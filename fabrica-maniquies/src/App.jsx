import GestionManiquies from "./components/GestionManiquies";
import GestionPiezas from "./components/GestionPiezas";
import GestionEnsamblajes from "./components/GestionEnsamblajes"; // 1. IMPORTAMOS EL NUEVO ARCHIVO

function App() {
  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '20px', fontFamily: 'sans-serif', backgroundColor: '#f1f5f9', minHeight: '100vh' }}>
      <header style={{ marginBottom: '30px', textAlign: 'center', backgroundColor: '#1e293b', color: 'white', padding: '20px', borderRadius: '12px' }}>
        <h1 style={{ margin: '0 0 5px 0' }}>🏭 Sistema de Gestión - Fábrica de Maniquíes</h1>
        <p style={{ margin: '0', color: '#94a3b8' }}>Panel de control de producción, piezas y ensamblaje final.</p>
      </header>
      
      {/* Sección 1: Gestión de Maniquíes */}
      <GestionManiquies />
      
      {/* Sección 2: Gestión de Piezas */}
      <GestionPiezas />
      
      {/* Sección 3: Armado y Ensamblaje */}
      <GestionEnsamblajes /> 
    </div>
  );
}

export default App;