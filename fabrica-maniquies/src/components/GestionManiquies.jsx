import { useState, useEffect } from 'react';

export default function GestionManiquies() {
  const [maniquies, setManiquies] = useState([]);
  

  const cargarManiquies = () => {
    fetch('http://localhost:3001/maniqui')
      .then(res => res.json())
      .then(data => setManiquies(data))
  };

  useEffect(() => {
    cargarManiquies();
  }, []);

  const registrarManiqui = (e) => {
    e.preventDefault();

    // 1. Calcular el ID numérico buscando el máximo real
    const maxId = maniquies.reduce((max, m) => {
      const idNumerico = parseInt(m.id);
      return !isNaN(idNumerico) && idNumerico > max ? idNumerico : max;
    }, 0);

    const nuevoId = String(maxId + 1); 

    const nuevoManiqui = {
      id: nuevoId, 
      Estado_De_Produccion: "En Proceso"
    };

    fetch('http://localhost:3001/maniqui', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(nuevoManiqui)
    })
    .then(res => res.json())
    .then((data) => {
      if (isNaN(data.id)) {
        console.warn("json-server ignoró el ID, forzando reescritura...");
        return fetch(`http://localhost:3001/maniqui/${data.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: nuevoId })
        }).then(() => nuevoId);
      }
      return data.id;
    })
    .then((idFinal) => {
      alert(`🎉 Orden de Trabajo Creada: Maniquí #${idFinal} registrado "En Proceso".`);
      cargarManiquies(); 
    })
    .catch(err => console.error("Error al crear maniquí:", err));
  };

  return (
    <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '12px', marginBottom: '24px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', border: '1px solid #e0e0e0' }}>
      <h2 style={{ margin: '0 0 16px 0', color: '#333' }}>🏭 Órdenes de Producción (Maniquíes)</h2>

      <form onSubmit={registrarManiqui} style={{ marginBottom: '24px', backgroundColor: '#f8fafc', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
        <p style={{ margin: '0 0 12px 0', color: '#475569', fontSize: '14px' }}>
          Al presionar el botón se abrirá una nueva orden de fabricación en la línea de montaje. El maniquí se creará con un ID correlativo y en estado <strong>"En Proceso"</strong>.
        </p>
        <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
          ➕ Iniciar Nuevo Maniquí
        </button>
      </form>

      {/* Tabla o lista simple para ver los maniquíes actuales */}
      <h3 style={{ fontSize: '16px', color: '#475569', marginBottom: '12px' }}>📋 Listado de Chasis en Cinta</h3>
      <ul>
        {maniquies.map(m => (
          <li key={m.id} style={{ marginBottom: '6px', fontSize: '14px' }}>
            <strong>Maniquí #{m.id}</strong> - 
            <span style={{ color: m.Estado_De_Produccion === 'Terminado' ? '#16a34a' : '#ea580c', fontWeight: 'bold', marginLeft: '5px' }}>
              {m.Estado_De_Produccion}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
