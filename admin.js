let catalogoLibros = [];

function initSidebarMenu({ buttonSelector, sidebarSelector, linkSelector = 'a', openClass = 'is-open', breakpoint = 992 }) {
  const toggleBtn = document.querySelector(buttonSelector);
  const sidebar = document.querySelector(sidebarSelector);
  if (!toggleBtn || !sidebar) return;

  const setMenuState = (isOpen) => {
    sidebar.classList.toggle(openClass, isOpen);
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    toggleBtn.textContent = isOpen ? '×' : '☰';
    toggleBtn.setAttribute('aria-label', isOpen ? 'Cerrar menú de administración' : 'Abrir menú de administración');
  };

  toggleBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    setMenuState(!sidebar.classList.contains(openClass));
  });

  sidebar.querySelectorAll(linkSelector).forEach((link) => {
    link.addEventListener('click', () => {
      if (window.innerWidth < breakpoint) setMenuState(false);
    });
  });

  document.addEventListener('click', (event) => {
    if (window.innerWidth >= breakpoint || !sidebar.classList.contains(openClass)) return;
    if (!sidebar.contains(event.target) && !toggleBtn.contains(event.target)) setMenuState(false);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= breakpoint && sidebar.classList.contains(openClass)) setMenuState(false);
  });
}

function mostrarReporte(tipo, mensajeHtml) {
  const contenedor = document.querySelector('#admin-validation-report');
  if (!contenedor) return;
  const clase = tipo === 'error' ? 'admin-report-error' : 'admin-report-success';
  const rol = tipo === 'error' ? 'alert' : 'status';
  contenedor.innerHTML = `<div class="admin-report ${clase}" role="${rol}">${mensajeHtml}</div>`;
}

function obtenerEstadoLibro(libro) {
  if (libro.stock === 0) return { texto: 'Agotado', clase: 'admin-badge-out' };
  if (libro.stock <= libro.stockMinimo) return { texto: 'Stock bajo', clase: 'admin-badge-low' };
  return { texto: 'Disponible', clase: 'admin-badge-available' };
}

function renderizarInventario(libros) {
  const tbody = document.querySelector('#admin-books-tbody');
  const kpiTotal = document.querySelector('#kpi-total-libros');
  const kpiBajo = document.querySelector('#kpi-stock-bajo');
  const kpiValor = document.querySelector('#kpi-valor-inventario');
  const contadorTabla = document.querySelector('#admin-table-count');

  const formatoMoneda = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
  const librosActivos = libros.filter((libro) => libro.activo);
  const librosStockBajo = libros.filter((libro) => libro.stock <= libro.stockMinimo);
  const valorTotal = libros.reduce((acum, libro) => acum + libro.precio * libro.stock, 0);

  if (kpiTotal) kpiTotal.textContent = librosActivos.length;
  if (kpiBajo) kpiBajo.textContent = librosStockBajo.length;
  if (kpiValor) kpiValor.textContent = `${formatoMoneda.format(valorTotal)} COP`;
  if (contadorTabla) contadorTabla.textContent = `${libros.length} títulos en catálogo`;
  if (!tbody) return;

  tbody.innerHTML = libros.map((libro) => {
    const estado = obtenerEstadoLibro(libro);
    return `
      <tr>
        <td class="admin-cell-code">${libro.codigo}</td>
        <td class="admin-cell-title">${libro.titulo}</td>
        <td>${libro.categoria}</td>
        <td class="admin-cell-num">${formatoMoneda.format(libro.precio)}</td>
        <td class="admin-cell-num">${libro.stock}</td>
        <td>${libro.autor}</td>
        <td><span class="admin-badge ${estado.clase}">${estado.texto}</span></td>
        <td>
          <div class="admin-row-actions">
            <button type="button" class="admin-action-btn admin-action-edit" data-action="edit" data-id="${libro.id}">Editar</button>
            <button type="button" class="admin-action-btn admin-action-delete" data-action="delete" data-id="${libro.id}">Eliminar</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}
function abrirFormularioLibro(libro = null) {
  const form = document.querySelector('#admin-book-form');
  const tituloForm = document.querySelector('#admin-form-title');
  if (!form) return;

  form.hidden = false;
  if (libro) {
    tituloForm.textContent = `Editar libro (${libro.codigo})`;
    document.querySelector('#book-id').value = libro.id;
    document.querySelector('#book-codigo').value = libro.codigo;
    document.querySelector('#book-titulo').value = libro.titulo;
    document.querySelector('#book-categoria').value = libro.categoria;
    document.querySelector('#book-autor').value = libro.autor;
    document.querySelector('#book-editorial').value = libro.editorial;
    document.querySelector('#book-isbn').value = libro.isbn;
    document.querySelector('#book-anio').value = libro.anioPublicacion;
    document.querySelector('#book-precio').value = libro.precio;
    document.querySelector('#book-stock').value = libro.stock;
    document.querySelector('#book-stock-min').value = libro.stockMinimo;
    document.querySelector('#book-activo').value = String(libro.activo);
  } else {
    tituloForm.textContent = 'Registrar nuevo libro';
    form.reset();
    document.querySelector('#book-id').value = '';
    const siguienteNum = catalogoLibros.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    document.querySelector('#book-codigo').value = `LIB${String(siguienteNum).padStart(3, '0')}`;
  }
  form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function initCrudInventario() {
  const form = document.querySelector('#admin-book-form');
  const btnAbrir = document.querySelector('#btn-open-register');
  const btnCancelar = document.querySelector('#admin-form-cancel');
  const tbody = document.querySelector('#admin-books-tbody');

  if (btnAbrir) btnAbrir.addEventListener('click', () => abrirFormularioLibro(null));
  if (btnCancelar && form) btnCancelar.addEventListener('click', () => { form.hidden = true; form.reset(); });

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const idActual = document.querySelector('#book-id').value;
      const nuevoId = idActual ? Number(idActual) : catalogoLibros.reduce((max, l) => Math.max(max, l.id), 0) + 1;

      const libroForm = {
        id: nuevoId,
        codigo: document.querySelector('#book-codigo').value.trim().toUpperCase(),
        titulo: document.querySelector('#book-titulo').value.trim(),
        categoria: document.querySelector('#book-categoria').value,
        precio: Number(document.querySelector('#book-precio').value),
        stock: Number(document.querySelector('#book-stock').value),
        stockMinimo: Number(document.querySelector('#book-stock-min').value),
        autor: document.querySelector('#book-autor').value.trim(),
        editorial: document.querySelector('#book-editorial').value.trim(),
        isbn: document.querySelector('#book-isbn').value.trim(),
        anioPublicacion: Number(document.querySelector('#book-anio').value),
        activo: document.querySelector('#book-activo').value === 'true'
      };

      const listaPrueba = idActual
        ? catalogoLibros.map((item) => (item.id === nuevoId ? libroForm : item))
        : [...catalogoLibros, libroForm];

      const errores = validarLibros(listaPrueba);
      if (errores.length > 0) {
        const listaErrores = errores.map((e) => `<li><strong>${e.campo}:</strong> ${e.descripcion}</li>`).join('');
        mostrarReporte('error', `<strong>Corrige los siguientes datos antes de guardar:</strong><ul>${listaErrores}</ul>`);
        return;
      }

      catalogoLibros = listaPrueba;
      renderizarInventario(catalogoLibros);
      form.hidden = true;
      form.reset();
      mostrarReporte('success', `Libro <strong>${libroForm.titulo}</strong> guardado correctamente.`);
    });
  }

  if (tbody) {
    tbody.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-action]');
      if (!btn) return;
      const id = Number(btn.dataset.id);
      const libro = catalogoLibros.find((item) => item.id === id);
      if (!libro) return;

      if (btn.dataset.action === 'edit') {
        abrirFormularioLibro(libro);
      } else if (btn.dataset.action === 'delete') {
        catalogoLibros = catalogoLibros.filter((item) => item.id !== id);
        renderizarInventario(catalogoLibros);
        mostrarReporte('success', `El libro <strong>${libro.titulo}</strong> fue eliminado del inventario.`);
      }
    });
  }
}

async function cargarYValidarCatalogo() {
  try {
    const respuesta = await fetch('libros.json');
    const libros = JSON.parse(await respuesta.text());
    const errores = validarLibros(libros);

    if (errores.length > 0) {
      const itemsError = errores.map((err) => `<li><strong>Índice ${err.indice} (ID: ${err.id ?? 'N/A'})</strong> · <code>${err.campo}</code>: ${err.descripcion}</li>`).join('');
      mostrarReporte('error', `<strong>Se encontraron ${errores.length} error(es) en el dataset:</strong><ul>${itemsError}</ul>`);
      return;
    }

    catalogoLibros = libros;
    mostrarReporte('success', `Dataset verificado correctamente: <strong>${catalogoLibros.length} libros</strong> listos para gestionar.`);
    renderizarInventario(catalogoLibros);
  } catch (error) {
    mostrarReporte('error', `Error al procesar el archivo JSON: ${error.message}`);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initSidebarMenu({ buttonSelector: '#admin-menu-btn', sidebarSelector: '#admin-sidebar-nav', linkSelector: '.admin-nav-link' });
  initCrudInventario();
  cargarYValidarCatalogo();
});
