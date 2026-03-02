# Manual Técnico: Sistema IoT para Gestión de Piscinas

## Aplicación SILOÉ - Guía Técnica para Estudiantes

---

## 1. Introducción

Este documento técnico tiene como objetivo proporcionar a los estudiantes una base teórica y práctica para implementar un sistema de monitorización de piscinas mediante IoT. El proyecto consiste en una aplicación web llamada **SILOÉ** que permite gestionar piscinas, visualizar parámetros de calidad del agua en tiempo real y recibir alertas cuando los valores están fuera de rango.

### 1.1 Componentes del Sistema

El sistema completo se compone de tres partes fundamentales:

- **Aplicación Frontend**: Interfaz de usuario desarrollada en React que permite visualizar datos, gestionar piscinas y recibir notificaciones.
- **Backend/API**: Sistema servidor que recibe los datos de los sensores y los almacena.
- **Sensores IoT**: Dispositivos hardware que miden los parámetros del agua y envían los datos.

---

## 2. Sensores IoT

A continuación se describen los sensores utilizados en el proyecto, sus características técnicas y protocolos de comunicación.

### 2.1 Dragino WQS-CB

El **Dragino WQS-CB** es un sensor compatible con LoRaWAN diseñado para entornos acuáticos. Sus principales características son:

- **Parámetros medidos**: pH, Temperatura, Conductividad Eléctrica (EC)
- **Conectividad**: LoRaWAN (868 MHz EU)
- **Batería**: Recargable solar o mediante USB-C
- **Precisión**:
  - pH: ±0.1
  - Temperatura: ±0.5°C
  - EC: ±5%
- **Profundidad máxima**: 2 metros
- **Rango de temperatura de operación**: -10°C a 50°C

#### Conexión a LoRaWAN

Para conectar el sensor Dragino a una red LoRaWAN, es necesario disponer de un gateway LoRaWAN. El proceso de configuración incluye:

1. **Configuración en TTN (The Things Network)**:
   - Crear una aplicación en TTN
   - Registrar el dispositivo con su DevEUI
   - Obtener las claves de sesión (AppSKey, NwkSKey)

2. **Configuración del sensor**:
   - Conectar mediante USB al sensor
   - Configurar los parámetros de red mediante comandos AT
   - Establecer el intervalo de transmisión de datos

3. **Payload Decoder**:
   El sensor envía los datos en formato binario. Ejemplo de decoder para TTN:

```javascript
function Decoder(bytes, port) {
  var decoded = {};
  
  // Byte 0-1: pH (big endian, divide by 100)
  decoded.ph = ((bytes[0] << 8) | bytes[1]) / 100;
  
  // Byte 2-3: Temperatura (big endian, divide by 100)
  decoded.temperature = ((bytes[2] << 8) | bytes[3]) / 100;
  
  // Byte 4-6: Conductividad (big endian)
  decoded.ec = ((bytes[4] << 16) | (bytes[5] << 8) | bytes[6]);
  
  // Byte 7: Batería (%)
  decoded.battery = bytes[7];
  
  return decoded;
}
```

### 2.2 Blue Connect Plus

El **Blue Connect Plus** es un sensor inteligente de piscina con conectividad WiFi y Bluetooth. Sus características principales son:

- **Parámetros medidos**: pH, Cloro, Temperatura, Conductividad
- **Conectividad**: WiFi 2.4 GHz + Bluetooth 5.0
- **Batería**: Hasta 2 años de autonomía
- **Precisión**:
  - pH: ±0.1
  - Cloro: ±0.2 ppm
  - Temperatura: ±0.5°C

#### Integración con la API

Blue Connect ofrece una API oficial para acceder a los datos del dispositivo. Para integrar el sensor con nuestro sistema:

1. **Obtención de credenciales**:
   - Registrar una cuenta de desarrollador en Blue Connect
   - Obtener el API Key y el device ID

2. **Consulta de datos mediante API REST**:

```bash
# Obtener datos actuales del dispositivo
curl -X GET "https://api.blueconnect.io/v2/devices/{device_id}/readings" \
  -H "Authorization: Bearer {api_key}" \
  -H "Content-Type: application/json"
```

3. **Respuesta de la API**:

```json
{
  "device_id": "BC-002",
  "timestamp": "2024-01-15T10:30:00Z",
  "readings": {
    "ph": 7.2,
    "temperature": 26.5,
    "chlorine": 1.2,
    "conductivity": 2500
  },
  "battery": 85,
  "status": "online"
}
```

---

## 3. Arquitectura del Sistema

### 3.1 Diagrama de Arquitectura

```
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│   Sensores IoT  │      │   Gateway/API   │      │  Aplicación Web │
│                 │      │                 │      │                 │
│ ┌─────────────┐ │      │ ┌─────────────┐ │      │ ┌─────────────┐ │
│ │  Dragino    │─┐    └►│ │   Node.js   │─┐    └►│ │   React     │ │
│ │  WQS-CB     │ │      │ │   Express   │ │      │ │   Frontend  │ │
│ └─────────────┘ │      │ └─────────────┘ │      │ └─────────────┘ │
│                 │      │                 │      │                 │
│ ┌─────────────┐ │      │ ┌─────────────┐ │      │ ┌─────────────┐ │
│ │  Blue       │─┼──────►│ │   MongoDB  │─┼──────►│ │   Gráficos  │ │
│ │  Connect    │ │      │ │   Database │ │      │ │   Recharts  │ │
│ └─────────────┘ │      │ └─────────────┘ │      │ └─────────────┘ │
└─────────────────┘      └─────────────────┘      └─────────────────┘
        │                        │                        │
        │    LoRaWAN/WiFi       │      HTTP/WebSocket     │
        └────────────────────────┴────────────────────────
```

### 3.2 Flujo de Datos

1. **Recolección**: Los sensores miden los parámetros del agua a intervalos configurables (típicamente cada 15-30 minutos).

2. **Transmisión**:
   - Dragino WQS-CB envía datos vía LoRaWAN al gateway
   - Blue Connect Plus envía datos directamente por WiFi

3. **Procesamiento**: El backend recibe los datos, los valida y los almacena.

4. **Visualización**: La aplicación web consulta los datos y los muestra al usuario.

---

## 4. Backend - Implementación Teórica

### 4.1 Estructura del Servidor

A continuación se presenta una implementación básica del backend utilizando Node.js y Express:

```javascript
// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// Esquema de MongoDB para mediciones
const measurementSchema = new mongoose.Schema({
  poolId: { type: String, required: true },
  vesselId: { type: String, required: true },
  sensorId: { type: String, required: true },
  parameters: {
    ph: { type: Number, min: 0, max: 14 },
    temperature: { type: Number },
    chlorine: { type: Number },
    turbidity: { type: Number },
    co2: { type: Number }
  },
  timestamp: { type: Date, default: Date.now },
  source: { type: String, enum: ['iot', 'manual'] }
});

const Measurement = mongoose.model('Measurement', measurementSchema);

// Endpoint para recibir datos de sensores
app.post('/api/measurements', async (req, res) => {
  try {
    const { poolId, vesselId, sensorId, parameters } = req.body;
    
    const measurement = new Measurement({
      poolId,
      vesselId,
      sensorId,
      parameters,
      source: 'iot'
    });
    
    await measurement.save();
    res.status(201).json({ success: true, id: measurement._id });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message });
  }
});

// Endpoint para obtener histórico de mediciones
app.get('/api/measurements/:poolId', async (req, res) => {
  try {
    const { startDate, endDate, parameter } = req.query;
    
    const query = { poolId: req.params.poolId };
    
    if (startDate && endDate) {
      query.timestamp = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    const measurements = await Measurement.find(query)
      .sort({ timestamp: -1 })
      .limit(1000);
    
    res.json(measurements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// WebSocket para notificaciones en tiempo real
const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8080 });

wss.on('connection', (ws) => {
  console.log('Cliente conectado');
  
  ws.on('message', (message) => {
    // Procesar mensaje
  });
});

// Función para enviar alertas
async function sendAlert(poolId, parameter, value, threshold) {
  const alert = {
    type: value > threshold ? 'danger' : 'warning',
    title: `${parameter} fuera de rango`,
    message: `Valor: ${value} (límite: ${threshold})`,
    poolId,
    timestamp: new Date()
  };
  
  // Guardar en base de datos
  // Enviar por WebSocket a todos los clientes conectados
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(alert));
    }
  });
}

app.listen(3000, () => {
  console.log('Servidor corriendo en puerto 3000');
});
```

### 4.2 Base de Datos - MongoDB

Colecciones recomendadas:

**pools**
```json
{
  "_id": "ObjectId",
  "name": "Piscina Principal",
  "address": "C/ Mayor 12",
  "titular": "Ayuntamiento de Ejemplo",
  "nRegistro": "R-2023-001",
  "volumen": 250000,
  "profundidadMax": 2.5,
  "profundidadMin": 1.2,
  "tipoVaso": "Piscina recreativa",
  "sistemaTratamiento": "Cloro + UV",
  "fechaAlta": "2020-03-15",
  "userId": "ObjectId"
}
```

**sensors**
```json
{
  "_id": "ObjectId",
  "sensorId": "WQS-001",
  "modelo": "Dragino WQS-CB",
  "tipo": "pH/Temp/EC",
  "poolId": "ObjectId",
  "vesselId": "ObjectId",
  "estado": "online",
  "bateria": 85,
  "lastSeen": "2024-01-15T10:30:00Z"
}
```

**measurements**
```json
{
  "_id": "ObjectId",
  "poolId": "ObjectId",
  "vesselId": "ObjectId",
  "sensorId": "WQS-001",
  "parameters": {
    "ph": 7.2,
    "temperature": 26.5,
    "chlorine": 1.2
  },
  "timestamp": "2024-01-15T10:30:00Z",
  "source": "iot"
}
```

---

## 5. Conexión Sensores - Aplicación

### 5.1 Integración MQTT

Para una comunicación más eficiente, se puede utilizar el protocolo MQTT:

```javascript
// Suscripción a topic de sensores
const mqtt = require('mqtt');
const client = mqtt.connect('mqtt://broker.hivemq.com:1883');

client.on('connect', () => {
  console.log('Conectado al broker MQTT');
  
  // Suscribirse a topic de mediciones
  client.subscribe('siloe/pools/+/measurements', (err) => {
    if (err) console.error('Error:', err);
  });
});

client.on('message', (topic, message) => {
  const data = JSON.parse(message.toString());
  
  // Reenviar al frontend mediante WebSocket
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({
        type: 'new_measurement',
        data: data
      }));
    }
  });
  
  // Verificar umbrales y generar alertas
  checkThresholds(data);
});
```

### 5.2 Fetch API desde Frontend

La aplicación frontend puede obtener datos de dos formas:

**1. Obtención por polling (intervalo)**:

```javascript
// hooks/usePoolData.js
import { useState, useEffect } from 'react';

export function usePoolData(poolId) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch(
          `/api/measurements/${poolId}?limit=1`
        );
        const result = await response.json();
        setData(result[0]);
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
    
    // Actualizar cada 5 minutos
    const interval = setInterval(fetchData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [poolId]);

  return { data, loading };
}
```

**2. WebSocket para tiempo real**:

```javascript
// hooks/useRealTimeData.js
import { useState, useEffect } from 'react';

export function useRealTimeData(poolId) {
  const [measurements, setMeasurements] = useState([]);

  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8080');

    ws.onopen = () => {
      console.log('Conectado al WebSocket');
    };

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      
      if (message.type === 'new_measurement' && 
          message.data.poolId === poolId) {
        setMeasurements(prev => [message.data, ...prev]);
      }
      
      if (message.type === 'alert') {
        // Mostrar notificación
        showNotification(message);
      }
    };

    return () => ws.close();
  }, [poolId]);

  return measurements;
}
```

---

## 6. Parámetros del Agua - Normativa

### 6.1 Rangos según RD 742/2013

| Parámetro | Rango Óptimo | Valor Máximo | Observaciones |
|-----------|--------------|--------------|---------------|
| pH | 7.2 - 7.6 | 8.0 | Fundamental para efectividad del cloro |
| Cloro libre | 0.5 - 2.0 mg/L | 3.0 mg/L | Mantiene agua desinfección |
| Temperatura | 24 - 30°C | 32°C | Según tipo de piscina |
| Turbidez | < 1 NTU | 1 NTU | Indicates agua limpia |
| Conductividad | 500 - 2500 µS/cm | 3000 µS/cm | Relacionada con sales disueltas |

### 6.2 Interpretación de Alertas

- **Alerta crítica (rojo)**: Parámetro fuera del valor máximo permitido
- **Aviso (amarillo)**: Parámetro cercano al límite
- **OK (verde)**: Parámetro dentro del rango óptimo

---

## 7. Manual de Usuario - Aplicación SILOÉ

### 7.1 Pantalla de Login

La aplicación comienza con una pantalla de autenticación donde el usuario debe introducir sus credenciales para acceder al sistema.

**Elementos de la pantalla**:
- Logo de la aplicación con el nombre "SILOÉ"
- Formulario de inicio de sesión con campos de email y contraseña
- Opción de registro para nuevos usuarios

### 7.2 Dashboard - Mis Piscinas

El dashboard principal muestra un listado de todas las piscinas gestionadas por el usuario.

**Funcionalidades**:
- Visualización del nombre y dirección de cada piscina
- Indicador de estado (OK / Alerta)
- Badge IoT cuando la piscina tiene sensores conectados
- Tiempo desde la última actualización
- Acceso rápido a cada piscina mediante toque

### 7.3 Detalle de Piscina

Al seleccionar una piscina, se muestra información detallada incluyendo:

**Cabecera**:
- Nombre y dirección de la piscina
- Volumen de agua
- Estado de conexión IoT

**Selector de vaso**:
- Pestañas para cambiar entre diferentes vasos de la misma piscina
- Ejemplo: Vaso principal, vaso pequeño, jacuzzi

**Grid de parámetros**:
- Visualización rápida de los principales parámetros
- Color según estado (verde=óptimo, amarillo=aviso, rojo=alerta)
- Origen del dato (IoT o manual)

**Parámetros monitorizados**:
- pH: Acididez del agua
- Temperatura: Grados centígrados
- Cloro: Concentración de cloro libre
- CO2: Nivel de dióxido de carbono
- Turbidez: Claridad del agua

### 7.4 Gráficos Históricos

Sección dedicada al análisis de tendencias de los parámetros.

**Características**:
- Selector de rango temporal (7 días, 30 días, 90 días, 1 año)
- Gráficos interactivos para cada parámetro
- Zona óptima resaltada en verde
- Estadísticas: mínimo, media, máximo, valor óptimo
- Exportación de informes en PDF

### 7.5 Gestión de Sensores

Pantalla de administración de dispositivos IoT.

**Información mostrada**:
- Modelo del sensor
- Tipo de parámetros que mide
- Estado de conexión (online/offline)
- Nivel de batería
- Último contacto
- Vaso al que está asignado

### 7.6 Detalles Técnicos

Información técnica de la piscina según registro oficial.

**Datos incluidos**:
- Titular de la instalación
- Número de registro sanitario
- Características físicas (volumen, superficie, profundidad)
- Sistema de tratamiento instalado
- Documentación relevante

### 7.7 Notificaciones

Sistema de alertas y notificaciones.

**Tipos de notificaciones**:
- Críticas: Parámetros fuera de rango máximo
- Avisos: Parámetros próximos al límite
- Información: Estado de sensores, actualizaciones

**Funcionalidades**:
- Filtrado por tipo y estado de lectura
- Marcar como leído
- Eliminar notificaciones
- Acceso rápido desde el menú inferior

### 7.8 Configuración

Ajustes de la aplicación y cuenta de usuario.

**Opciones disponibles**:
- Perfil de usuario
- Notificaciones push
- Modo oscuro
- Información de la aplicación
- Normativa aplicable (RD 742/2013)

---

## 8. Guía de Instalación para Estudiantes

### 8.1 Requisitos Previos

- Node.js (v18 o superior)
- npm o yarn
- MongoDB (local o Atlas)
- Git

### 8.2 Pasos de Instalación

```bash
# Clonar el repositorio
git clone https://github.com/tu-repo/siloe-app.git

# Instalar dependencias del frontend
cd siloe-app
npm install

# Instalar dependencias del backend
cd ../siloe-backend
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales

# Iniciar MongoDB
mongod

# Iniciar backend
npm run dev

# Iniciar frontend (en otra terminal)
cd ../siloe-app
npm run dev
```

### 8.3 Configuración de Sensores

1. **Dragino WQS-CB**:
   - Configurar en TTN
   - Establecer intervalo de transmisión
   - Deploy del decoder

2. **Blue Connect**:
   - Conectar a WiFi mediante app oficial
   - Obtener API Key
   - Configurar webhook al backend

---

## 9. Referencias y Recursos

- [The Things Network](https://www.thethingsnetwork.org/)
- [MQTT.org](https://mqtt.org/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [React Documentation](https://react.dev/)
- [RD 742/2013 - Piscinas de uso público](https://www.boe.es/buscar/doc.php?id=BOE-A-2013-11021)

---

## 10. Anexos

### A. Códigos de Error Comunes

| Código | Descripción |
|--------|-------------|
| E001 | Sensor no responde |
| E002 | Datos inválidos recibidos |
| E003 | Batería baja |
| E004 | Conexión de red perdida |

### B. Tabla de Referencia pH-Cloro

| pH | Cloro mínimo | Cloro óptimo |
|-----|--------------|--------------|
| 6.5 | 0.5 mg/L | 1.0 mg/L |
| 7.0 | 0.8 mg/L | 1.5 mg/L |
| 7.5 | 1.2 mg/L | 2.0 mg/L |
| 8.0 | 2.0 mg/L | 3.0 mg/L |

---

**Documento creado para fines educativos**
**Aplicación SILOÉ - Gestión de Piscinas**
