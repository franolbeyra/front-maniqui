# 🏭 Sistema de Gestión y Control de Calidad - Fábrica de Maniquíes

Este proyecto es una aplicación web desarrollada en **React** y consolidada con **JSON-Server** que simula el flujo operativo, el control de inventario y la línea de ensamblaje automatizada de una planta de fabricación de maniquíes.

El sistema no solo registra datos, sino que implementa rigurosas **Reglas de Negocio (Control de Calidad)** en el frontend para evitar fallas físicas en el proceso de producción real.

---

## 🛠️ Reglas de Negocio Implementadas ("La Regla de Oro")

El sistema regula automáticamente el flujo basándose en las restricciones físicas de un maniquí estándar:

1. **Gestión Automática de Órdenes:** Los nuevos maniquíes se registran directamente con el estado `"En Proceso"`.
2. **Control de Inventario en Tiempo Real:** No se puede encastrar ninguna pieza a un maniquí si no hay suficiente `Stock_Disponible` en el inventario de piezas. Al realizar el ensamblaje, el stock se descuenta automáticamente.
3. **Restricción de Extremidades:** Un maniquí solo puede recibir un juego máximo de componentes:
   * **Brazos:** Máximo 2
   * **Piernas:** Máximo 2
   * **Torso:** Máximo 1
   * **Cabeza:** Máximo 1
4. **Control de Simetría (Lados):** El sistema impide registrar dos brazos izquierdos o dos piernas derechas en el mismo maniquí. Valida quirúrgicamente la propiedad `Lado`.
5. **Cierre de Producción Automatizado (QA):** En el momento exacto en que un maniquí acumula exitosamente su configuración óptima (1 Cabeza, 1 Torso, 2 Brazos y 2 Piernas simétricas), el sistema dispara una actualización para cambiar su estado automáticamente a `"Terminado"`.

---

## 🚀 Estructura del Proyecto

* **`/src/components/GestionPiezas.jsx`**: Módulo de control de stock. Bloquea dinámicamente el campo de ubicación en `Centro` para torsos/cabezas y habilita `Izquierda/Derecha` para extremidades. Traduce los IDs de tipo a nombres reales en la tabla.
* **`/src/components/GestionManiquies.jsx`**: Panel que inicia nuevas órdenes de trabajo con IDs numéricos correlativos.
* **`/src/components/GestionEnsamblajes.jsx`**: El cerebro del sistema. Ejecuta los cruces de datos, valida las restricciones simétricas y gestiona el flujo de control de calidad. Incluye un botón de sincronización de fábrica en tiempo real.

---

## 💻 Instrucciones para Levantar el Proyecto

### 1. Clonar o descargar el repositorio
Asegurate de estar parado en la carpeta raíz del proyecto desde tu terminal.

### 2. Instalar dependencias
Instalá los módulos necesarios para React (incluyendo dependencias de diseño si aplica):
```bash
npm install

### 3. Iniciar la Base de Datos Simulada (JSON-Server)
El frontend requiere de la API simulada corriendo en el puerto 3001 para interactuar con el archivo db.json. Ejecutá:
```bash
npm run backend

### 4. Iniciar la Aplicación de React
En otra pestaña de la terminal, corre el servidor de desarrollo de Vite/React:
```bash
npm run dev