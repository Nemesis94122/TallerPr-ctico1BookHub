const STORAGE_KEY = 'bookhub_catalogo_v1';
let catalogoLibros = [];
let graficoCategorias = null;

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

function mostrarReporte(tipo, mensajeHtml, selector = '#admin-validation-report') {
  const contenedor = document.querySelector(selector);
  if (!contenedor) return;
  if (!mensajeHtml) {
    contenedor.innerHTML = '';
    return;
  }
  const clase = tipo === 'error' ? 'admin-report-error' : 'admin-report-success';
  const rol = tipo === 'error' ? 'alert' : 'status';
  contenedor.innerHTML = `<div class="admin-report ${clase}" role="${rol}">${mensajeHtml}</div>`;
}

function calcularEstadoLibro(libro) {
  if (libro.stock === 0) return { texto: 'Agotado', clase: 'admin-badge-out' };
  if (libro.stock <= libro.stockMinimo) return { texto: 'Stock bajo', clase: 'admin-badge-low' };
  return { texto: 'Disponible', clase: 'admin-badge-available' };
}

function guardarLibros() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(catalogoLibros));
}

function actualizarSelectEditoriales() {
  const selectEditorial = document.querySelector('#admin-filter-editorial');
  if (!selectEditorial) return;
  const valorPrevio = selectEditorial.value;
  const editoriales = [...new Set(catalogoLibros.map((libro) => libro.editorial))].sort((a, b) => a.localeCompare(b, 'es'));

  selectEditorial.innerHTML = `<option value="">Todas las editoriales</option>` +
    editoriales.map((ed) => `<option value="${ed}">${ed}</option>`).join('');

  if (editoriales.includes(valorPrevio)) selectEditorial.value = valorPrevio;
}
function actualizarKPIs() {
  const kpiTotal = document.querySelector('#kpi-total-libros');
  const kpiBajo = document.querySelector('#kpi-stock-bajo');
  const kpiValor = document.querySelector('#kpi-valor-inventario');

  const formatoMoneda = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
  const activos = catalogoLibros.filter((libro) => libro.activo);
  const stockBajo = catalogoLibros.filter((libro) => libro.stock > 0 && libro.stock <= libro.stockMinimo);
  const valorTotal = catalogoLibros.reduce((acum, libro) => acum + libro.precio * libro.stock, 0);

  if (kpiTotal) kpiTotal.textContent = activos.length;
  if (kpiBajo) kpiBajo.textContent = stockBajo.length;
  if (kpiValor) kpiValor.textContent = `${formatoMoneda.format(valorTotal)} COP`;
}

function actualizarGrafico() {
  const canvas = document.querySelector('#admin-category-chart');
  if (!canvas || typeof Chart === 'undefined') return;

  const conteo = catalogoLibros.reduce((acc, libro) => {
    acc[libro.categoria] = (acc[libro.categoria] || 0) + 1;
    return acc;
  }, {});

  const etiquetas = Object.keys(conteo);
  const valores = Object.values(conteo);

   if (graficoCategorias) {
    graficoCategorias.data.labels = etiquetas;
    graficoCategorias.data.datasets[0].data = valores;
    graficoCategorias.update();
    return;
  }


  graficoCategorias = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: etiquetas,
      datasets: [{
        label: 'Cantidad de libros',
        data: valores,
        backgroundColor: '#1B365D',
        hoverBackgroundColor: '#C85A32',
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
    }
  });
}

function renderizarLibros(lista) {
  const grid = document.querySelector('#admin-books-grid');
  const contador = document.querySelector('#admin-cards-count');
  const formatoMoneda = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

  actualizarKPIs();
  actualizarGrafico();
  if (contador) contador.textContent = `${lista.length} de ${catalogoLibros.length} libros`;
  if (!grid) return;

  if (lista.length === 0) {
    grid.innerHTML = `<p class="admin-empty-state">No se encontraron libros con los filtros aplicados.</p>`;
    return;
  }

  grid.innerHTML = lista.map((libro) => {
    const estado = calcularEstadoLibro(libro);
    return `
      <article class="admin-book-card">
        <div class="admin-book-card-top">
          <span class="admin-cell-code">${libro.codigo}</span>
          <span class="admin-badge ${estado.clase}">${estado.texto}</span>
        </div>
        <h3 class="admin-book-card-title">${libro.titulo}</h3>
        <p class="admin-book-card-meta">${libro.categoria} · ${libro.anioPublicacion}</p>
        <div class="admin-book-card-details">
          <span><strong>Autor:</strong> ${libro.autor}</span>
          <span><strong>Editorial:</strong> ${libro.editorial}</span>
          <span><strong>ISBN:</strong> ${libro.isbn}</span>
          <span><strong>Stock disponible:</strong> ${libro.stock} uds. (Mín: ${libro.stockMinimo})</span>
        </div>
        <p class="admin-book-card-price">${formatoMoneda.format(libro.precio)} COP</p>
        <div class="admin-book-card-actions">
          <button type="button" class="admin-action-btn admin-action-edit" data-action="edit" data-id="${libro.id}">Editar</button>
          <button type="button" class="admin-action-btn admin-action-delete" data-action="delete" data-id="${libro.id}">Eliminar</button>
        </div>
      </article>
    `;
  }).join('');
}

function filtrarLibros() {
  const texto = (document.querySelector('#admin-search-input')?.value || '').trim().toLowerCase();
  const categoria = document.querySelector('#admin-filter-category')?.value || '';
  const editorial = document.querySelector('#admin-filter-editorial')?.value || '';
  const estadoFiltro = document.querySelector('#admin-filter-status')?.value || '';

  const filtrados = catalogoLibros.filter((libro) => {
    const coincideTexto = !texto ||
      libro.titulo.toLowerCase().includes(texto) ||
      libro.autor.toLowerCase().includes(texto) ||
      libro.editorial.toLowerCase().includes(texto) ||
      libro.isbn.includes(texto);

    const coincideCategoria = !categoria || libro.categoria === categoria;
    const coincideEditorial = !editorial || libro.editorial === editorial;
    const estadoActual = calcularEstadoLibro(libro).texto;
    const coincideEstado = !estadoFiltro || estadoActual === estadoFiltro;

    return coincideTexto && coincideCategoria && coincideEditorial && coincideEstado;
  });

  renderizarLibros(filtrados);
}
function abrirModal(id = null) {
  const modal = document.querySelector('#admin-book-modal');
  const form = document.querySelector('#admin-book-form');
  const tituloForm = document.querySelector('#admin-form-title');
  if (!modal || !form) return;

  mostrarReporte('', '', '#admin-modal-errors');
  modal.hidden = false;

  const libro = id !== null ? catalogoLibros.find((item) => item.id === Number(id)) : null;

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
    tituloForm.textContent = 'Agregar nuevo libro';
    form.reset();
    document.querySelector('#book-id').value = '';
    const siguienteNum = catalogoLibros.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    document.querySelector('#book-codigo').value = `LIB${String(siguienteNum).padStart(3, '0')}`;
  }
}

function cerrarModal() {
  const modal = document.querySelector('#admin-book-modal');
  const form = document.querySelector('#admin-book-form');
  if (modal) modal.hidden = true;
  if (form) form.reset();
  mostrarReporte('', '', '#admin-modal-errors');
}

function guardarLibro() {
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
    mostrarReporte('error', `<strong>Corrige los siguientes datos:</strong><ul>${listaErrores}</ul>`, '#admin-modal-errors');
    return;
  }

  catalogoLibros = listaPrueba;
  guardarLibros();
  actualizarSelectEditoriales();
  filtrarLibros();
  cerrarModal();
  mostrarReporte('success', `Libro <strong>${libroForm.titulo}</strong> guardado correctamente.`);
}

function eliminarLibro(id) {
  const libro = catalogoLibros.find((item) => item.id === Number(id));
  if (!libro) return;

  const confirmado = window.confirm(`¿Estás seguro de eliminar "${libro.titulo}" (${libro.codigo}) del inventario?`);
  if (!confirmado) return;

  catalogoLibros = catalogoLibros.filter((item) => item.id !== Number(id));
  guardarLibros();
  actualizarSelectEditoriales();
  filtrarLibros();
  mostrarReporte('success', `El libro <strong>${libro.titulo}</strong> fue eliminado del catálogo.`);
}

async function cargarLibros() {
  try {
    const guardado = localStorage.getItem(STORAGE_KEY);
    if (guardado) {
      const datosLocales = JSON.parse(guardado);
      if (Array.isArray(datosLocales) && validarLibros(datosLocales).length === 0) {
        catalogoLibros = datosLocales;
        actualizarSelectEditoriales();
        filtrarLibros();
        mostrarReporte('success', `Catálogo cargado desde localStorage (<strong>${catalogoLibros.length} libros</strong>).`);
        return;
      }
    }

    const respuesta = await fetch('libros.json');
    const libros = JSON.parse(await respuesta.text());
    const errores = validarLibros(libros);

    if (errores.length > 0) {
      const itemsError = errores.map((err) => `<li><strong>Índice ${err.indice} (ID: ${err.id ?? 'N/A'})</strong> · <code>${err.campo}</code>: ${err.descripcion}</li>`).join('');
      mostrarReporte('error', `<strong>Se encontraron ${errores.length} error(es) en el dataset:</strong><ul>${itemsError}</ul>`);
      return;
    }

    catalogoLibros = libros;
    guardarLibros();
    actualizarSelectEditoriales();
    filtrarLibros();
    mostrarReporte('success', `Dataset inicial cargado desde libros.json (<strong>${catalogoLibros.length} libros</strong>).`);
  } catch (error) {
    mostrarReporte('error', `Error al cargar el catálogo: ${error.message}`);
  }
}

function initEventosAdmin() {
  const modal = document.querySelector('#admin-book-modal');
  const form = document.querySelector('#admin-book-form');
  const btnAbrir = document.querySelector('#btn-open-register');
  const btnCancelar = document.querySelector('#admin-form-cancel');
  const btnRestaurar = document.querySelector('#btn-reset-storage');
  const btnLimpiarFiltros = document.querySelector('#btn-clear-filters');
  const grid = document.querySelector('#admin-books-grid');
  const inputBuscar = document.querySelector('#admin-search-input');
  const selectCat = document.querySelector('#admin-filter-category');
  const selectEd = document.querySelector('#admin-filter-editorial');
  const selectEstado = document.querySelector('#admin-filter-status');

  if (btnAbrir) btnAbrir.addEventListener('click', () => abrirModal(null));
  if (btnCancelar) btnCancelar.addEventListener('click', cerrarModal);
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) cerrarModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal && !modal.hidden) cerrarModal(); });

  if (inputBuscar) inputBuscar.addEventListener('input', filtrarLibros);
  if (selectCat) selectCat.addEventListener('change', filtrarLibros);
  if (selectEd) selectEd.addEventListener('change', filtrarLibros);
  if (selectEstado) selectEstado.addEventListener('change', filtrarLibros);

  if (btnLimpiarFiltros) {
    btnLimpiarFiltros.addEventListener('click', () => {
      if (inputBuscar) inputBuscar.value = '';
      if (selectCat) selectCat.value = '';
      if (selectEd) selectEd.value = '';
      if (selectEstado) selectEstado.value = '';
      filtrarLibros();
    });
  }

  if (btnRestaurar) {
    btnRestaurar.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      cargarLibros();
    });
  }

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      guardarLibro();
    });
  }

  if (grid) {
    grid.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-action]');
      if (!btn) return;
      if (btn.dataset.action === 'edit') abrirModal(btn.dataset.id);
      if (btn.dataset.action === 'delete') eliminarLibro(btn.dataset.id);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initSidebarMenu({ buttonSelector: '#admin-menu-btn', sidebarSelector: '#admin-sidebar-nav', linkSelector: '.admin-nav-link' });
  initEventosAdmin();
  cargarLibros();
});
