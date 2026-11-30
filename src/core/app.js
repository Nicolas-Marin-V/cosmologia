import Alpine from 'https://cdn.jsdelivr.net/npm/alpinejs@3.14.8/dist/module.esm.js';
import { loadInitialBundle } from '../services/dataLoader.js';

document.addEventListener('alpine:init', () => {
  Alpine.data('boletinNuclear', () => ({
    cargando: true,
    errorCarga: null,

    // Datos desacoplados
    ui: null,
    radiacion: null,
    aplicaciones: null,
    cronologia: null,
    defensa: null,
    proteccion: null,
    bibliografia: null,

    // Estado de interfaz en memoria
    vistaActiva: 'fundamentos',
    temaOscuro: false,
    escalaPx: 16,

    // Selectores interactivos de cada módulo
    tipoRadiacionActivoId: 'alfa',
    pasoReactorIdx: 0,
    faseProteccionIdx: 0,
    dosisSeleccionadaIdx: 2,
    categoriaFiltro: 'Todas',

    // Estado para imágenes externas y visor modal
    escudoError: false,
    fotosError: {},
    adjuntoModal: null,

    async init() {
      try {
        const bundle = await loadInitialBundle();
        this.ui = bundle.uiConfig;
        this.radiacion = bundle.radiacionBase;
        this.aplicaciones = bundle.reactorRadioterapia;
        this.cronologia = bundle.hitosSovieticos;
        this.defensa = bundle.defensaAtomica;
        this.proteccion = bundle.proteccionCivil;
        this.bibliografia = bundle.bibliografia;
      } catch (err) {
        this.errorCarga = err.message;
      } finally {
        this.cargando = false;
      }
    },

    // Controles de Accesibilidad
    cambiarEscala(delta) {
      const nuevaEscala = Math.min(22, Math.max(13, this.escalaPx + delta));
      this.escalaPx = nuevaEscala;
      document.documentElement.style.fontSize = `${this.escalaPx}px`;
    },

    restablecerEscala() {
      this.escalaPx = 16;
      document.documentElement.style.fontSize = '16px';
    },

    alternarTema() {
      this.temaOscuro = !this.temaOscuro;
      document.documentElement.classList.toggle('theme-dark', this.temaOscuro);
    },

    // Navegación
    seleccionarVista(idVista) {
      this.vistaActiva = idVista;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    // Gestión de adjuntos fotográficos
    marcarErrorFoto(clave) {
      this.fotosError[clave] = true;
    },

    abrirModalAdjunto(adjunto) {
      this.adjuntoModal = adjunto;
    },

    cerrarModalAdjunto() {
      this.adjuntoModal = null;
    },

    // Getters computados
    get tipoActivo() {
      if (!this.radiacion) return null;
      return (
        this.radiacion.tipos.find((t) => t.id === this.tipoRadiacionActivoId) ||
        this.radiacion.tipos[0]
      );
    },

    get pasoReactorActivo() {
      if (!this.aplicaciones) return null;
      return this.aplicaciones.reactor.componentes[this.pasoReactorIdx] || this.aplicaciones.reactor.componentes[0];
    },

    get faseProteccionActiva() {
      if (!this.proteccion) return null;
      return this.proteccion.fases[this.faseProteccionIdx] || this.proteccion.fases[0];
    },

    get dosisActiva() {
      if (!this.proteccion || !this.proteccion.escalaDosis) return null;
      return this.proteccion.escalaDosis.niveles[this.dosisSeleccionadaIdx] || this.proteccion.escalaDosis.niveles[0];
    },

    get hitosFiltrados() {
      if (!this.cronologia) return [];
      if (this.categoriaFiltro === 'Todas') {
        return this.cronologia.hitos;
      }
      return this.cronologia.hitos.filter((h) => h.categoria === this.categoriaFiltro);
    }
  }));
});

Alpine.start();