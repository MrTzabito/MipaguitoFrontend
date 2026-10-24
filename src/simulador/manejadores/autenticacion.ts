import { http, HttpResponse } from "msw";
import { esContrasenaSegura } from "@/modulos/autenticacion/dominio";
import { db } from "../baseDeDatos";
import { api, error, latencia, tokenDe, usuarioDeRequest, usuarioDto } from "../servidor";

type Login = { usuario: string; contrasena: string };

const buscarPorIdentificador = (identificador: string) => {
  const id = identificador.trim().toLowerCase();
  return db.usuarios.find((u) => u.identificador.toLowerCase() === id);
};

export const manejadoresAutenticacion = [
  http.post(api("/auth/login"), async ({ request }) => {
    await latencia(600);
    const { usuario, contrasena } = (await request.json()) as Login;
    const u = buscarPorIdentificador(usuario);
    if (!u || u.contrasena !== contrasena) return error(401, "Usuario o contraseña incorrectos.");
    const trabajador = u.trabajadorId ? db.trabajadores.find((t) => t.id === u.trabajadorId) : undefined;
    if (trabajador && !trabajador.activo) return error(403, "Tu usuario está desactivado. Habla con el dueño del negocio.", "usuario_inactivo");
    if (trabajador) trabajador.ultimoAcceso = new Date();
    return HttpResponse.json({ accessToken: tokenDe(u), tokenType: "bearer", usuario: usuarioDto(u) });
  }),

  http.get(api("/auth/me"), async ({ request }) => {
    await latencia(150);
    const u = usuarioDeRequest(request);
    return u ? HttpResponse.json(usuarioDto(u)) : error(401, "Tu sesión terminó. Vuelve a entrar.");
  }),

  http.post(api("/auth/logout"), () => new HttpResponse(null, { status: 204 })),

  http.post(api("/auth/cambiar-contrasena"), async ({ request }) => {
    await latencia();
    const u = usuarioDeRequest(request);
    if (!u) return error(401, "Tu sesión terminó. Vuelve a entrar.");
    const { actual, nueva } = (await request.json()) as { actual: string; nueva: string };
    if (u.contrasena !== actual) return error(422, "La contraseña actual no es correcta.");
    if (!esContrasenaSegura(nueva)) return error(422, "La nueva contraseña es muy corta.");
    u.contrasena = nueva;
    return new HttpResponse(null, { status: 204 });
  }),

  http.post(api("/auth/recuperacion/solicitar"), async ({ request }) => {
    await latencia(500);
    const { identificador } = (await request.json()) as { identificador: string };
    // Por seguridad responde igual exista o no la cuenta. El código de la demo es siempre 123456.
    db.codigosRecuperacion.set(identificador.trim().toLowerCase(), "123456");
    return HttpResponse.json({ destino: identificador.includes("@") ? identificador : "tu celular registrado" });
  }),

  http.post(api("/auth/recuperacion/verificar"), async ({ request }) => {
    await latencia(400);
    const { identificador, codigo } = (await request.json()) as { identificador: string; codigo: string };
    const id = identificador.trim().toLowerCase();
    if (db.codigosRecuperacion.get(id) !== codigo) return error(422, "El código no es correcto o ya venció. En la demo es 123456.");
    return HttpResponse.json({ tokenRecuperacion: `rec.${id}` });
  }),

  http.post(api("/auth/recuperacion/restablecer"), async ({ request }) => {
    await latencia(400);
    const { tokenRecuperacion, nueva } = (await request.json()) as { tokenRecuperacion: string; nueva: string };
    const u = buscarPorIdentificador(tokenRecuperacion.replace(/^rec\./, ""));
    if (u) u.contrasena = nueva;
    return new HttpResponse(null, { status: 204 });
  }),
];
