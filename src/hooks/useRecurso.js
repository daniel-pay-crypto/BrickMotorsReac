import { useEffect, useState } from 'react';
import { api } from '../data/api.js';

export function useRecurso(ruta) {
  const [estado, setEstado] = useState({});
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let activo = true;
    if (ruta) api(ruta).then(datos => {
      if (activo) setEstado({ ruta, version, datos });
    }).catch(error => {
      if (activo) setEstado({ ruta, version, error });
    });
    return () => { activo = false; };
  }, [ruta, version]);
  return { ...(estado.ruta === ruta ? estado : {}), cargando: Boolean(ruta) && (estado.ruta !== ruta || estado.version !== version), recargar: () => setVersion(v => v + 1) };
}
