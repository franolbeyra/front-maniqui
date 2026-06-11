import { useState, useEffect } from 'react';

export default function GestionEnsamblajes() {
  const [ensamblajes, setEnsamblajes] = useState([]);
  const [maniquies, setManiquies] = useState([]);
  const [piezas, setPiezas] = useState([]);

  // Campos del formulario
  const [maniquiID, setManiquiID] = useState('');
  const [piezaID, setPiezaID] = useState('');

  const cargarDatos = () => {
    // 1. Traemos los ensamblajes registrados
    fetch('http://localhost:3000/ensamblaje')
      .then(res => res.json())
      .then(data => setEnsamblajes(data))
      .catch(err => console.error("Error al cargar ensamblajes:", err));

    // 2. Traemos los maniquíes (usa m.id y m.estado)
    fetch('http://localhost:3000/maniqui')
      .then(res => res.json())
      .then(data => setManiquies(data))
      .catch(err => console.error("Error al cargar maniquíes:", err));

    // 3. Traemos las piezas en stock (usa p.id, p.nombre, p.nroSerie, p.stock, p.lado)
    fetch('http://localhost:3000/pieza')
      .then(res => res.json())
      .then(data => setPiezas(data))
      .catch(err => console.error("Error al cargar piezas:", err));
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const obtenerInfoManiqui = (id) => {
    const m = maniquies.find(item => String(item.id) === String(id));
    return m ? `Maniquí ID: #${m.id} (${m.estado || 'En Proceso'})` : `Maniquí ID: #${id}`;
  };

  const obtenerInfoPieza = (id) => {
    const p = piezas.find(item => String(item.id || item.PiezaID) === String(id));
    if (!p) return `Pieza ID: #${id}`;
    return `${p.nombre} (${p.nroSerie || 'S/N'}) ${p.lado ? `[${p.lado}]` : ''}`;
  };

  // =================================================================
  // PROCESO DE ENSAMBLAJE (DELEGA LAS REGLAS ESTRICTAS AL BACKEND)
  // =================================================================
  const registrarEnsamblaje = (e) => {
    e.preventDefault();
    if (!maniquiID || !piezaID) return alert("Por favor, selecciona un maniquí y una pieza.");

    const nuevoEnsamblaje = {
      maniquiID: maniquiID,
      piezaID: piezaID
    };

    // Le pegamos al endpoint de ensamblaje del backend
    fetch('http://localhost:3000/ensamblaje', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nuevoEnsamblaje)
    })
    .then(async (res) => {
      const data = await res.json();
      if (!res.ok) {
        // Captura el error de la regla de negocio infringida que manda Express
        throw new Error(data.error || "Error en el ensamblaje");
      }
      return data;
    })
    .then((data) => {
      alert(`🎉 ${data.mensaje}`);
      setPiezaID('');    // Reseteamos selección de pieza
      setManiquiID('');  // ✨ Reseteamos también la selección del maniquí para sincronizar visualmente
      cargarDatos();   // Sincroniza stock, maniquíes y tablas al unísono
    })
    .catch(err => {
      // Salta el alert prolijo con "REGLA INFRINGIDA" o "CONTROL DE CALIDAD RECHAZADO"
      alert(`⚠️ Operación Rechazada:\n\n${err.message}`);
    });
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
        
        {/* 1. Selección de Maniquí */}
        <div style={{ display: 'grid', gap: '5px' }}>
          <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>1. Seleccionar Maniquí Destino:</label>
          <select value={maniquiID} onChange={(e) => setManiquiID(e.target.value)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
            <option value="">-- Seleccione --</option>
            {maniquies.map(m => (
              <option key={m.id} value={m.id}>Maniquí #{m.id} ({m.estado})</option>
            ))}
          </select>
        </div>

        {/* 2. Selección de Piezas en Stock */}
        <div style={{ display: 'grid', gap: '5px' }}>
          <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>2. Pieza del Inventario:</label>
          <select value={piezaID} onChange={(e) => setPiezaID(e.target.value)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', minWidth: '280px' }}>
            <option value="">-- Seleccione Pieza --</option>
            {piezas.map(p => (
              <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                {p.nombre} - {p.nroSerie} {p.lado ? `(${p.lado})` : ''} (Dispo: {p.stock} u.)
              </option>
            ))}
          </select>
        </div>

        {/* Botón de acción */}
        <button type="submit" style={{ padding: '10px 16px', backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', height: '38px' }}>
          Encastrar e Impactar Stock 🛠️
        </button>
      </form>

      {/* Historial de Encastres */}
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
            <tr key={ens.id || ens.EnsamblajeID} style={{ borderBottom: '1px solid #e2e8f0' }}>
              <td style={{ padding: '12px', color: '#64748b' }}>#{ens.id || ens.EnsamblajeID}</td>
              <td style={{ padding: '12px', fontWeight: '600' }}>{obtenerInfoManiqui(ens.ManiquiID || ens.maniquiID)}</td>
              <td style={{ padding: '12px' }}>{obtenerInfoPieza(ens.PiezaID || ens.piezaID)}</td>
              <td style={{ padding: '12px' }}>
                <span style={{ backgroundColor: '#f0fdf4', color: '#166534', padding: '4px 8px', borderRadius: '4px', fontSize: '13px', fontWeight: 'bold' }}>
                  {ens.Cantidad_Usada || ens.cantidad || 1} u.
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}