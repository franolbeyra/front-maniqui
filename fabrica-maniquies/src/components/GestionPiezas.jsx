import { useState, useEffect } from 'react';

export default function GestionPiezas() {
  const [piezas, setPiezas] = useState([]);
  const [tipos, setTipos] = useState([]);

  const [tipoID, setTipoID] = useState('');
  const [stock, setStock] = useState('');
  const [nroSerie, setNroSerie] = useState('');
  const [material, setMaterial] = useState('');
  const [color, setColor] = useState('');
  const [lado, setLado] = useState('Centro');
  const [fecha, setFecha] = useState('');
  const [talle, setTalle] = useState('M');

  // 2. PETICIONES A LA API
  const cargarDatos = () => {
    fetch('http://localhost:3001/pieza')
      .then(res => res.json())
      .then(data => setPiezas(data));

    fetch('http://localhost:3001/tipopieza')
      .then(res => res.json())
      .then(data => setTipos(data));
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const guardarPieza = (e) => {
    e.preventDefault();
    if (!tipoID || !nroSerie || !material) {
      return alert("Por favor, completa los campos obligatorios");
    }

    const nuevaPieza = {
      TipoID: parseInt(tipoID),
      Stock_Disponible: parseInt(stock) || 0,
      Numero_Serie: nroSerie,
      Material: material,
      Color: color || 'Blanco',
      Lado: lado,
      Fecha_Fabricacion: fecha || new Date().toISOString().split('T')[0],
      Talle: talle
    };

    fetch('http://localhost:3001/pieza', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nuevaPieza)
    })
    .then(res => res.json())
    .then(() => {
      cargarDatos();
      setNroSerie('');
      setMaterial('');
      setStock('');
    })
    .catch(err => console.error("Error al guardar pieza:", err));
  };

  const eliminarPieza = (id) => {
  if (!window.confirm("¿Estás seguro de que querés eliminar esta pieza?")) return;

  fetch(`http://localhost:3001/pieza/${id}`, {
    method: 'DELETE'
  })
  .then(res => {
    if (!res.ok) throw new Error("No se pudo eliminar");
    return res.json();
  })
  .then(() => {
    cargarDatos(); 
  })
  .catch(err => console.error("Error al eliminar:", err));
};

  const obtenerNombreTipo = (tipoID) => {
  const t = tipos.find(tipo => String(tipo.id) === String(tipoID));
  return t ? t.Nombre_Tipo : 'Desconocido';
};

 
  return (
    <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '12px', marginBottom: '24px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', border: '1px solid #e0e0e0' }}>
      <h2 style={{ margin: '0 0 16px 0', color: '#333' }}>🧩 Gestión de Piezas de Maniquíes</h2>

      <form onSubmit={guardarPieza} style={{ display: 'grid', gap: '15px', marginBottom: '24px', backgroundColor: '#f8fafc', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
        <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', color: '#475569' }}>Registrar Nueva Pieza</h3>
        
        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
          <div style={{ display: 'grid', gap: '5px' }}>
            <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#64748b' }}>Tipo de Pieza (*):</label>
            <select value={tipoID} onChange={(e) => setTipoID(e.target.value)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
              <option value="">-- Seleccionar --</option>
              {tipos.map(t => (
                <option key={t.id} value={t.id}>{t.Nombre_Tipo}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gap: '5px' }}>
            <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#64748b' }}>Nro. Serie (*):</label>
            <input type="text" value={nroSerie} onChange={(e) => setNroSerie(e.target.value)} placeholder="Ej: SERIE-X9" style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
          </div>

          <div style={{ display: 'grid', gap: '5px' }}>
            <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#64748b' }}>Material (*):</label>
            <input type="text" value={material} onChange={(e) => setMaterial(e.target.value)} placeholder="Ej: Plástico" style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
          <div style={{ display: 'grid', gap: '5px' }}>
            <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#64748b' }}>Stock Inicial:</label>
            <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '90px' }} />
          </div>

          <div style={{ display: 'grid', gap: '5px' }}>
            <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#64748b' }}>Color:</label>
            <input type="text" value={color} onChange={(e) => setColor(e.target.value)} placeholder="Blanco" style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '100px' }} />
          </div>

          <div style={{ display: 'grid', gap: '5px' }}>
  <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#475569' }}>Lado / Ubicación:</label>
  
  {(() => {
    // Buscamos el nombre del tipo seleccionado actualmente en el formulario
    const tipoSeleccionado = tipos.find(t => String(t.id) === String(tipoID));
    const nombreTipo = tipoSeleccionado ? tipoSeleccionado.Nombre_Tipo.toLowerCase() : '';


    if (nombreTipo === 'torso' || nombreTipo === 'cabeza') {
      if (lado !== 'Centro') setLado('Centro');
      
      return (
        <input 
          type="text" 
          value="Centro" 
          disabled 
          style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#e2e8f0', color: '#475569', fontWeight: 'bold', width: '150px' }} 
        />
      );
    }
    return (
      <select 
        value={lado === 'Centro' ? '' : lado} 
        style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '150px' }}
      >
        <option value="">-- Seleccione --</option>
        <option value="Izquierda">Izquierda</option>
        <option value="Derecha">Derecha</option>
      </select>
    );
  })()}
</div>

          <div style={{ display: 'grid', gap: '5px' }}>
            <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#64748b' }}>Talle:</label>
            <input type="text" value={talle} onChange={(e) => setTalle(e.target.value)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '60px' }} />
          </div>
        </div>

        <button type="submit" style={{ padding: '10px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }}>
          Guardar Pieza
        </button>
      </form>

      {/* Tabla elegante con el Paso 1 aplicado */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
              <th style={{ padding: '12px' }}>PiezaID</th>
              <th style={{ padding: '12px' }}>Tipo de Pieza (Relación)</th> 
              <th style={{ padding: '12px' }}>Nro Serie</th>
              <th style={{ padding: '12px' }}>Material</th>
              <th style={{ padding: '12px' }}>Color</th>
              <th style={{ padding: '12px' }}>Lado</th>
              <th style={{ padding: '12px' }}>Talle</th>
              <th style={{ padding: '12px' }}>Stock</th>
              <th style={{ padding: '12px' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {piezas.map((p) => (
  <tr key={p.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
      <td style={{ padding: '12px', fontWeight: 'bold', color: '#1e293b' }}>
        {obtenerNombreTipo(p.TipoID)}
      </td>
    <td style={{ padding: '12px' }}>{p.Numero_Serie}</td>
    <td style={{ padding: '12px' }}>{p.Material}</td>
    <td style={{ padding: '12px' }}>{p.Color}</td>
    <td style={{ padding: '12px' }}><span style={{ backgroundColor: '#f1f5f9', padding: '3px 6px', borderRadius: '4px', fontSize: '13px' }}>{p.Lado}</span></td>
    <td style={{ padding: '12px' }}>{p.Talle}</td>
    <td style={{ padding: '12px', fontWeight: 'bold', color: '#059669' }}>{p.Stock_Disponible} u.</td>
    
    {/* Botón de eliminar con estilo destacado */}
    <td style={{ padding: '12px' }}>
      <button 
        onClick={() => eliminarPieza(p.id)} 
        style={{ padding: '6px 10px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
      >
        🗑️ Eliminar
      </button>
    </td>
  </tr>
))}
          </tbody>
        </table>
      </div>
    </div>
  );
}