# RCA-Chatbot-Joomla
## 1. Descripción

RCA-Chatbot-Joomla es una implementación del asistente virtual RCA adaptada para un ambiente de pruebas en Joomla, diseñada para evaluar funcionalidades, experiencia de usuario e integración de servicios antes de su incorporación en los productos institucionales definitivos.

La solución contempla la implementación de un chatbot basado en inteligencia artificial orientado a responder consultas relacionadas con el Reporte de Compromiso Académico (RCA), incluyendo normativa, procedimientos, conceptos asociados al registro de actividades académicas y otras consultas específicas vinculadas al desempeño académico institucional.

Su propósito es servir como plataforma de validación y pruebas para servicios que, en su versión final, serán consumidos desde aplicaciones móviles y portales académicos institucionales de la Universidad de Valparaíso.

---

## 2. Arquitectura de implementación

La solución fue diseñada considerando las restricciones y particularidades de Joomla, separando la interfaz y la lógica de la siguiente manera:

### 2.1 Módulo HTML

Contiene la estructura visual del chatbot:

- Pantalla de acceso.
- Encabezado de la aplicación.
- Área de conversación.
- Preguntas sugeridas.
- Contador de consultas.
- Componentes de sesión de usuario.

Este contenido debe ser incorporado mediante un Módulo HTML Personalizado dentro de Joomla.

### 2.2 Script de Ajustes

Contiene toda la lógica de la aplicación:

- Validación de correo electrónico.
- Gestión de autenticación.
- Manejo de sesión.
- Integración con servicios backend.
- Control de consultas diarias.
- Gestión de mensajes.
- Eventos de interfaz.
- Recuperación y cierre de sesión.

Este código debe incorporarse mediante un Script de Ajustes disponible dentro de la misma interfaz administrativa de Joomla.

---

## 3. Objetivo del ambiente de pruebas

El ambiente fue habilitado para:

- Validar la integración con servicios de autenticación.
- Probar la interacción con servicios de consulta RCA.
- Evaluar la experiencia de usuario previa a la liberación.
- Recopilar métricas de uso durante las etapas piloto.
- Detectar oportunidades de mejora funcional y visual.
- Obtener retroalimentación de unidades participantes.

La plataforma no corresponde a la versión final del producto y su comportamiento puede diferir respecto de las implementaciones definitivas en aplicaciones móviles o portales institucionales.

---

## 4. Funcionalidades implementadas
### 4.1 Acceso mediante correo electrónico
- Solicitud de correo previo al acceso al chat.
- Validación de formato de correo electrónico.
- Verificación de autorización mediante servicio de autenticación.
- Bloqueo de acceso para usuarios no autorizados.

### 4.2 Gestión de sesión
- Identificación visual del usuario autenticado.
- Persistencia temporal de sesión en navegador.
- Cierre de sesión desde la interfaz.
- Reinicio del estado de la conversación al cambiar de usuario.

### 4.3 Consulta al asistente RCA
- Envío de preguntas libres.
- Preguntas sugeridas de acceso rápido.
- Respuestas generadas mediante integración con servicios backend especializados.

### 4.4 Control de consultas diarias
- Consulta al servicio de control de uso.
- Visualización de consultas disponibles.
- Actualización dinámica del contador.
- Restricción automática al alcanzar el límite definido.

### 4.5 Mejoras de experiencia de usuario
- Validación previa de acceso.
- Mensajes de error contextualizados.
- Indicador visual durante la autenticación.
- Prevención de múltiples solicitudes simultáneas.
- Recuperación automática de sesión válida.

---

## 5. Consideraciones técnicas
- Implementación optimizada para ejecutarse dentro de módulos HTML de Joomla.
- Diseño orientado a pruebas y validaciones funcionales.
- Dependencia de los servicios backend asociados a autenticación, conteo de consultas y motor conversacional RCA.
- Utilización de almacenamiento de sesión del navegador mediante sessionStorage.
- Compatible con flujos de evaluación y pilotos controlados.

---

## 6. Estado

Versión piloto para evaluación funcional y validación de servicios.

Implementación disponible para revisión posterior a la primera ronda de pruebas y ajustes de experiencia de usuario asociados al proceso de autenticación y control de acceso.