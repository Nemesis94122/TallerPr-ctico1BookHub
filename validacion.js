function validarLibros(lista) {
  const errores = [];

  if (!Array.isArray(lista)) {
    errores.push({
      indice: -1,
      id: null,
      campo: "lista",
      descripcion: "El dataset proporcionado debe ser un arreglo de libros."
    });
    return errores;
  }

  const categoriasValidas = [
    "Literatura",
    "Ciencia y tecnología",
    "Tecnología",
    "Educación",
    "Historia",
    "Infantil",
    "Infantil y juvenil",
    "Desarrollo personal"
  ];

  const idsVistos = new Set();
  const codigosVistos = new Set();
  const isbnsVistos = new Set();

  const patronCodigo = /^LIB\d{3}$/;
  const patronIsbn = /^\d{13}$/;
  const anioMinimo = 1450;
  const anioMaximo = 2026;

  const registrarError = (indice, id, campo, descripcion) => {
    errores.push({ indice, id, campo, descripcion });
  };

  lista.forEach((libro, indice) => {
    if (typeof libro !== "object" || libro === null) {
      registrarError(indice, null, "libro", "El elemento no es un objeto válido.");
      return;
    }

    const id = libro.id ?? null;

    if (!Number.isInteger(libro.id) || libro.id <= 0) {
      registrarError(indice, id, "id", "El ID debe ser un número entero mayor que cero.");
    } else if (idsVistos.has(libro.id)) {
      registrarError(indice, id, "id", `El ID ${libro.id} está duplicado.`);
    } else {
      idsVistos.add(libro.id);
    }

    if (typeof libro.codigo !== "string" || !patronCodigo.test(libro.codigo)) {
      registrarError(indice, id, "codigo", "El código debe seguir el patrón LIB seguido de tres dígitos (ej. LIB001).");
    } else if (codigosVistos.has(libro.codigo)) {
      registrarError(indice, id, "codigo", `El código ${libro.codigo} está duplicado.`);
    } else {
      codigosVistos.add(libro.codigo);
    }

    if (typeof libro.titulo !== "string" || libro.titulo.trim().length < 2 || libro.titulo.trim().length > 150) {
      registrarError(indice, id, "titulo", "El título no puede estar vacío y debe tener entre 2 y 150 caracteres.");
    }

    if (typeof libro.autor !== "string" || libro.autor.trim().length < 2 || libro.autor.trim().length > 100) {
      registrarError(indice, id, "autor", "El autor no puede estar vacío y debe tener entre 2 y 100 caracteres.");
    }

    if (typeof libro.editorial !== "string" || libro.editorial.trim().length < 2 || libro.editorial.trim().length > 100) {
      registrarError(indice, id, "editorial", "La editorial no puede estar vacía y debe tener entre 2 y 100 caracteres.");
    }

    if (typeof libro.categoria !== "string" || !categoriasValidas.includes(libro.categoria)) {
      registrarError(indice, id, "categoria", `La categoría "${libro.categoria}" no pertenece a la lista de categorías válidas.`);
    }

    if (!Number.isInteger(libro.precio) || libro.precio <= 0) {
      registrarError(indice, id, "precio", "El precio debe ser un número entero positivo en pesos colombianos.");
    }

    if (!Number.isInteger(libro.stock) || libro.stock < 0) {
      registrarError(indice, id, "stock", "El stock debe ser un número entero mayor o igual a cero.");
    }

    if (!Number.isInteger(libro.stockMinimo) || libro.stockMinimo < 0) {
      registrarError(indice, id, "stockMinimo", "El stock mínimo debe ser un número entero mayor o igual a cero.");
    }

    if (typeof libro.isbn !== "string" || !patronIsbn.test(libro.isbn)) {
      registrarError(indice, id, "isbn", "El ISBN debe ser una cadena numérica de exactamente 13 dígitos.");
    } else if (isbnsVistos.has(libro.isbn)) {
      registrarError(indice, id, "isbn", `El ISBN ${libro.isbn} está duplicado en el dataset.`);
    } else {
      isbnsVistos.add(libro.isbn);
    }

    if (!Number.isInteger(libro.anioPublicacion) || libro.anioPublicacion < anioMinimo || libro.anioPublicacion > anioMaximo) {
      registrarError(indice, id, "anioPublicacion", `El año de publicación debe ser un entero entre ${anioMinimo} y ${anioMaximo}.`);
    }

    if (typeof libro.activo !== "boolean") {
      registrarError(indice, id, "activo", "El campo activo debe ser de tipo booleano (true o false).");
    }
  });

  return errores;
}
