import { useState, useEffect } from 'react';

export default function GestionEnsamblajes() {
  const [ensamblajes, setEnsamblajes] = useState([]);
  const [maniquies, setManiquies] = useState([]);
  const [piezas, setPiezas] = useState([]);
  const [tipos, setTipos] = useState([]);

  // Campos del formulario
  const [maniquiID, setManiquiID] = useState('');
  const [piezaID, setPiezaID] = useState('');
  const [cantidadUsada, setCantidadUsada] = useState('1');

  const cargarDatos = () => {
    fetch('http://localhost:3001/ensamblaje').then(res => res.json()).then(data => setEnsamblajes(data));
    fetch('http://localhost:3001/maniqui').then(res => res.json()).then(data => setManiquies(data));
    fetch('http://localhost:3001/pieza').then(res => res.json()).then(data => setPiezas(data));
    fetch('http://localhost:3001/tipopieza').then(res => res.json()).then(data => setTipos(data));
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const obtenerInfoManiqui = (id) => {
    const m = maniquies.find(item => String(item.id) === String(id));
    return m ? `Maniquí ID: ${m.id} (${m.Estado_De_Produccion})` : `Maniquí ID: ${id}`;
  };

  const obtenerInfoPieza = (id) => {
    const p = piezas.find(item => String(item.id) === String(id));
    if (!p) return `Pieza ID: ${id}`;
    const t = tipos.find(tipo => String(tipo.id) === String(p.TipoID));
    return `${t ? t.Nombre_Tipo : 'Pieza'} (${p.Numero_Serie})`;
  };

  // =================================================================
  // LOGICA DE NEGOCIO (CON REGLA DE ORO Y AUTO-TERMINADO)
  // =================================================================
  const registrarEnsamblaje = (e) => {
    e.preventDefault();
    if (!maniquiID || !piezaID || !cantidadUsada) return alert("Por favor, selecciona todos los campos");

    const cantSolicitada = parseInt(cantidadUsada);

    // 1. CONTROL DE INVENTARIO
    const piezaSeleccionada = piezas.find(p => String(p.id) === String(piezaID));
    if (!piezaSeleccionada) return alert("No se encontró la pieza seleccionada.");

    if (parseInt(piezaSeleccionada.Stock_Disponible) < cantSolicitada) {
      return alert(`❌ ¡Sin Stock en Inventario! Intentás usar ${cantSolicitada} unidad(es), pero solo quedan ${piezaSeleccionada.Stock_Disponible} disponibles.`);
    }

    // =================================================================
    // 2. CONTROL REGLA DE ORO (CON FILTRO DE LADO IZQUIERDO/DERECHO)
    // =================================================================
    const tipoSeleccionado = tipos.find(t => String(t.id) === String(piezaSeleccionada.TipoID));
    if (!tipoSeleccionado) return alert("Error al identificar las reglas de este tipo de pieza.");

    const nombreDelTipo = tipoSeleccionado.Nombre_Tipo; // Ej: "Brazo", "Pierna"
    const limiteMaximo = parseInt(tipoSeleccionado.Unidades_Por_Maniqui); 
    const ladoPiezaNueva = piezaSeleccionada.Lado; // "Izquierda", "Derecha" o "Centro"

    const ensamblajesPrevios = ensamblajes.filter(ens => String(ens.ManiquilD) === String(maniquiID));
    
    let unidadesYaPuestas = 0;
    let yaTieneMismoLado = false;

    ensamblajesPrevios.forEach(ens => {
      const p = piezas.find(item => String(item.id) === String(ens.PiezaID));
      
      if (p && String(p.TipoID) === String(tipoSeleccionado.id)) {
        unidadesYaPuestas += parseInt(ens.Cantidad_Usada);
        
        if ((nombreDelTipo === 'Brazo' || nombreDelTipo === 'Pierna') && p.Lado === ladoPiezaNueva) {
          yaTieneMismoLado = true;
        }
      }
    });

    if (unidadesYaPuestas + cantSolicitada > limiteMaximo) {
      return alert(` REGLA INFRINGIDA:\n\nUn maniquí solo puede tener un máximo de ${limiteMaximo} ${nombreDelTipo}(s).\nEste maniquí ya tiene: ${unidadesYaPuestas}/${limiteMaximo}.`);
    }

    // VALIDACIÓN 2: ¿Está intentando repetir el mismo lado?
    if (yaTieneMismoLado) {
      return alert(` CONTROL DE CALIDAD RECHAZADO:\n\nEste maniquí YA TIENE un(a) ${nombreDelTipo} del lado ${ladoPiezaNueva}.\nNo podés armar un maniquí con dos partes del mismo lado.`);
    }

    // 3. PROCESO DE GUARDADO
    const nuevoEnsamblaje = {
      ManiquilD: maniquiID,
      PiezaID: piezaID,
      Cantidad_Usada: cantSolicitada
    };

    fetch('http://localhost:3001/ensamblaje', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nuevoEnsamblaje)
    })
    .then(res => res.json())
    .then(() => {
      const nuevoStock = parseInt(piezaSeleccionada.Stock_Disponible) - cantSolicitada;
      return fetch(`http://localhost:3001/pieza/${piezaSeleccionada.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ Stock_Disponible: nuevoStock })
      });
    })
    .then(() => {
      return fetch('http://localhost:3001/ensamblaje');
    })
    .then(res => res.json())
    .then((todosLosEnsamblajes) => {
      const historialActualizado = todosLosEnsamblajes.filter(ens => String(ens.ManiquilD) === String(maniquiID));
      
      // Contadores físicos
      let conteo = { Brazo: 0, Torso: 0, Pierna: 0, Cabeza: 0 };

      historialActualizado.forEach(ens => {
        const p = piezas.find(item => String(item.id) === String(ens.PiezaID));
        const t = tipos.find(tipo => String(tipo.id) === String(p?.TipoID));
        if (t && conteo[t.Nombre_Tipo] !== undefined) {
          conteo[t.Nombre_Tipo] += parseInt(ens.Cantidad_Usada);
        }
      });

      if (conteo.Brazo === 2 && conteo.Torso === 1 && conteo.Pierna === 2 && conteo.Cabeza === 1) {
        return fetch(`http://localhost:3001/maniqui/${maniquiID}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ Estado_De_Production: 'Terminado', Estado_De_Produccion: 'Terminado' }) // Grabamos ambos por si las dudas
        }).then(() => {
          alert(`🎉 ¡EXCELENTE! El Maniquí #${maniquiID} completó todas sus piezas necesarias y pasó automáticamente a estado "Terminado".`);
        });
      } else {
        alert(`✔️ Pieza ensamblada con éxito. El maniquí sigue "En Proceso" hasta completar todas sus partes.`);
      }
    })
    .then(() => {
      cargarDatos(); 
      setCantidadUsada('1');
    })
    .catch(err => console.error("Error en el proceso:", err));
  };

  return (
    <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '12px', marginBottom: '24px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', border: '1px solid #e0e0e0' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
        <h2 style={{ margin: 0, color: '#333' }}>⚙️ Línea de Ensamblaje Avanzada</h2>
        <button 
          type="button" 
          onClick={cargarDatos} 
          style={{ padding: '6px 12px', backgroundColor: '#64748b', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}
        >
          🔄 Sincronizar Datos de la Fábrica
        </button>
      </div>

      <form onSubmit={registrarEnsamblaje} style={{ display: 'flex', gap: '15px', alignItems: 'flex-end', flexWrap: 'wrap', marginBottom: '24px', backgroundColor: '#f8fafc', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
        
        <div style={{ display: 'grid', gap: '5px' }}>
          <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>1. Seleccionar Maniquí Destino:</label>
          <select value={maniquiID} onChange={(e) => setManiquiID(e.target.value)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
            <option value="">-- Seleccione --</option>
            {maniquies.map(m => (
              <option key={m.id} value={m.id}>Maniquí #{m.id} ({m.Estado_De_Produccion})</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'grid', gap: '5px' }}>
          <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>2. Pieza del Inventario:</label>
          <select value={piezaID} onChange={(e) => setPiezaID ? setPiezaID(e.target.value) : setPiezaID(e.target.value)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', minWidth: '250px' }}>
            <option value="">-- Seleccione Pieza --</option>
            {piezas.map(p => {
              const t = tipos.find(tipo => String(tipo.id) === String(p.TipoID));
              return (
                <option key={p.id} value={p.id} disabled={p.Stock_Disponible <= 0}>
                  {t ? t.Nombre_Tipo : 'Pieza'} - {p.Numero_Serie} (Disponibles: {p.Stock_Disponible} u.)
                </option>
              );
            })}
          </select>
        </div>

        <div style={{ display: 'grid', gap: '5px' }}>
          <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>Cantidad:</label>
          <input type="number" value={cantidadUsada} onChange={(e) => setCantidadUsada(e.target.value)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '70px' }} min="1" />
        </div>

        <button type="submit" style={{ padding: '10px 16px', backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
          Encastrar e Impactar Stock 🛠️
        </button>
      </form>

      <h3 style={{ fontSize: '16px', color: '#475569', marginBottom: '12px' }}>📋 Componentes Encastrados por Maniquí</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
            <th style={{ padding: '12px' }}>Ensamblaje ID</th>
            <th style={{ padding: '12px' }}>Maniquí Afectado</th>
            <th style={{ padding: '12px' }}>Pieza Utilizada</th>
            <th style={{ padding: '12px' }}>Cantidad</th>
          </tr>
        </thead>
        <tbody>
          {ensamblajes.map((ens) => (
            <tr key={ens.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
              <td style={{ padding: '12px', color: '#64748b' }}>#{ens.id}</td>
              <td style={{ padding: '12px', fontWeight: '600' }}>{obtenerInfoManiqui(ens.ManiquilD)}</td>
              <td style={{ padding: '12px' }}>{obtenerInfoPieza(ens.PiezaID)}</td>
              <td style={{ padding: '12px' }}>
                <span style={{ backgroundColor: '#f0fdf4', color: '#166534', padding: '4px 8px', borderRadius: '4px', fontSize: '13px', fontWeight: 'bold' }}>
                  {ens.Cantidad_Usada} u.
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}