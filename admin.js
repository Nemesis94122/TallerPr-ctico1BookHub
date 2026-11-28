function initSidebarMenu({ buttonSelector, sidebarSelector, linkSelector = 'a', openClass = 'is-open', breakpoint = 992 }) {
  const toggleBtn = document.querySelector(buttonSelector);
  const sidebar = document.querySelector(sidebarSelector);

  if (!toggleBtn || !sidebar) return;

  const setMenuState = (isOpen) => {
    sidebar.classList.toggle(openClass, isOpen);
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    toggleBtn.textContent = isOpen ? '×' : '☰';
    toggleBtn.setAttribute(
      'aria-label',
      isOpen ? 'Cerrar menú de administración' : 'Abrir menú de administración'
    );
  };

  toggleBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    const isCurrentlyOpen = sidebar.classList.contains(openClass);
    setMenuState(!isCurrentlyOpen);
  });

  sidebar.querySelectorAll(linkSelector).forEach((link) => {
    link.addEventListener('click', () => {
      if (window.innerWidth < breakpoint) {
        setMenuState(false);
      }
    });
  });

  document.addEventListener('click', (event) => {
    if (window.innerWidth >= breakpoint) return;
    if (!sidebar.classList.contains(openClass)) return;

    const clickedInsideSidebar = sidebar.contains(event.target);
    const clickedToggleBtn = toggleBtn.contains(event.target);

    if (!clickedInsideSidebar && !clickedToggleBtn) {
      setMenuState(false);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth >= breakpoint && sidebar.classList.contains(openClass)) {
      setMenuState(false);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initSidebarMenu({
    buttonSelector: '#admin-menu-btn',
    sidebarSelector: '#admin-sidebar-nav',
    linkSelector: '.admin-nav-link'
  });
});
