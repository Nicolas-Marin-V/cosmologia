const sessionCache = new Map();

export async function fetchJsonResource(path) {
  if (sessionCache.has(path)) {
    return sessionCache.get(path);
  }

  let response;
  try {
    response = await fetch(path, {
      headers: { Accept: 'application/json' }
    });
  } catch (networkError) {
    throw new Error(
      `No se pudo acceder a "${path}". Verifica que la aplicación esté corriendo mediante un servidor HTTP local (ej. Live Server o python -m http.server) y no abierta directamente con file://.`
    );
  }

  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status} al cargar el archivo de datos: ${path}`);
  }

  const data = await response.json();
  sessionCache.set(path, data);
  return data;
}

export async function loadInitialBundle() {
  const [
    uiConfig,
    radiacionBase,
    reactorRadioterapia,
    hitosSovieticos,
    defensaAtomica,
    proteccionCivil,
    bibliografia
  ] = await Promise.all([
    fetchJsonResource('./data/ui_config.json'),
    fetchJsonResource('./data/radiacion_base.json'),
    fetchJsonResource('./data/reactor_radioterapia.json'),
    fetchJsonResource('./data/hitos_sovieticos.json'),
    fetchJsonResource('./data/defensa_atomica.json'),
    fetchJsonResource('./data/proteccion_civil.json'),
    fetchJsonResource('./data/bibliografia.json')
  ]);

  return {
    uiConfig,
    radiacionBase,
    reactorRadioterapia,
    hitosSovieticos,
    defensaAtomica,
    proteccionCivil,
    bibliografia
  };
}