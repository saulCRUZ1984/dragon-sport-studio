// VALIDACIONES del formulario de confirmación
// Luis Castro

// Cédula ecuatoriana: algoritmo módulo 10
function validarCedula(cedula) {
  if (!/^\d{10}$/.test(cedula)) return "La cédula tiene 10 dígitos.";

  // Los 2 primeros dígitos son la provincia (01 a 24, o 30 para extranjeros)
  const provincia = Number(cedula.slice(0, 2));
  if (!((provincia >= 1 && provincia <= 24) || provincia === 30)) return "El código de provincia de la cédula no existe.";

  // El tercer dígito de una persona natural es menor que 6
  if (Number(cedula[2]) >= 6) return "La cédula no corresponde a una persona natural.";

  // Se multiplican los 9 primeros dígitos por 2,1,2,1,2,1,2,1,2.
  // Si un resultado pasa de 9, se le resta 9. Al final se suman todos.
  let suma = 0;
  for (let i = 0; i < 9; i++) {
    let valor = Number(cedula[i]) * (i % 2 === 0 ? 2 : 1);
    if (valor > 9) valor -= 9;
    suma += valor;
  }
  // Lo que falta para la siguiente decena es el dígito verificador
  const verificador = (10 - (suma % 10)) % 10;
  return verificador === Number(cedula[9]) ? "" : "La cédula no es válida, revisa los números.";
}

function validarCorreo(correo) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo) ? "" : "Escribe un correo como nombre@dominio.com.";
}

function validarTelefono(telefono) {
  return /^09\d{8}$/.test(telefono) ? "" : "Escribe un celular de 10 dígitos que empiece con 09.";
}

function validarNombreCliente(nombre) {
  return /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]{3,60}$/.test(nombre) && nombre.includes(" ") ? "" : "Escribe tu nombre y apellido, solo letras.";
}
