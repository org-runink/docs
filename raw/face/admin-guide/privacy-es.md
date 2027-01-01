---
type: Policy
title: "Política de privacidad de la app FACE (ES)"
description: "Política de privacidad de la app FACE para Android: qué recopila, qué no, quién recibe los datos, cuánto tiempo se conservan y cómo eliminar tu cuenta."
tags: [face, privacy, legal]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Privacy & Legal"
x-runink-order: 96
resource: "https://docs.runink.org/face/admin-guide/privacy-es/"
---

[English](/face/admin-guide/privacy-policy) · [Français](/face/admin-guide/privacy-fr-ca) · **Español** · [Português](/face/admin-guide/privacy-pt-br)

*Última actualización: 6 de diciembre de 2026*

Esta política cubre la app Android **FACE** (que se distribuirá en Google Play; aún no publicada) de **Technologies
Runink Inc.** (identificador de aplicación `org.runink.face`) y el despliegue de
FACE al que se conecta, `face.runink.org`. FACE es una consola empresarial para
equipos de logística y preparación de pedidos. La
[política de privacidad de Runink](https://runink.org/privacy) cubre la cuenta de
tu organización, su facturación y los datos operativos que FACE procesa para
ella. Esta página cubre lo que agrega la app.

## Quién puede usar FACE

FACE no tiene registro público. Un administrador de tu organización agrega tu
correo electrónico a su instancia de FACE. El inicio de sesión con Google solo
funciona para las direcciones de esa lista, y solo si Google indica que la
dirección está verificada. La primera vez que inicias sesión, FACE te crea una
cuenta con el rol que eligió el administrador.

## Qué recopila FACE

### Tu cuenta

- **Tu correo electrónico.** Con el inicio de sesión de Google, la app le pide a
Google `openid`, `email` y `profile`, y solo envía a FACE el token de
identidad firmado por Google. Nunca vemos tu contraseña de Google.
- **El registro de tu cuenta** contiene un identificador interno, tu correo, un
hash de contraseña, tu secreto de dos factores si configuraste uno, tu rol y la
fecha de creación de la cuenta. **No contiene tu nombre.**
- **Tu sesión** dura 12 horas. Al cerrar sesión, primero se cierra en el
servidor y después se borra el token del teléfono.
- **Los registros del servidor** guardan los inicios de sesión, incluido el
correo que inició sesión o que fue rechazado.

### Preguntas y archivos

- **Las preguntas** que escribes o dictas en Preguntar se guardan con su
ejecución, para que el historial pueda mostrarlas.
- **Los archivos adjuntos** se envían tal cual, con sus metadatos (por ejemplo,
las coordenadas GPS de una foto tomada con otra app de cámara). FACE lee cada
archivo en memoria y guarda **el texto leído**, hasta 64 KB por archivo, no el
archivo en sí.
- **Los planos de sitio** son la excepción: un plano que subes se guarda como el
archivo original.

### Cámara

La cámara se usa en una sola pantalla y solo mientras está abierta.

- **Detección en vivo.** Mientras la pantalla está abierta, se envían imágenes a
tu despliegue de FACE para que dibuje recuadros y etiquetas sobre la vista
previa. Esas imágenes no se guardan.
- **Evaluar.** Una foto se envía para análisis solo cuando pulsas Evaluar. FACE
guarda el **resultado** (lo que reconoció, su material y su estado), no la
foto.
- **Imágenes de evidencia.** El operador de una instancia puede elegir guardar
una copia anotada de una foto evaluada. Está **desactivado salvo que el
operador lo active**. Si está activo, solo se guarda una copia cuando la
evaluación encontró un objeto para inspeccionar, y se muestra durante 30 días
como máximo. El almacenamiento de FACE no puede borrar lo que escribió, así que
el archivo cifrado queda hasta que el operador lo hace expirar.
- **Los videos** se escriben en un archivo temporal para extraer imágenes, y ese
archivo se borra al terminar. FACE guarda el texto leído del video.
- **Las personas.** FACE no identifica, rastrea ni perfila a las personas. No se guarda ningún recorte de una persona.
Cuando pulsas Evaluar, se analiza la foto completa, así que una persona que
aparezca en ella puede ser vista por el modelo. Una imagen de evidencia
guardada no se difumina y puede mostrar a un transeúnte.

### Micrófono y voz

El micrófono se usa solo cuando tocas un botón de micrófono. No hay escucha en
segundo plano ni palabra de activación.

- **Barra de comandos y Fetch Center.** Tu voz va a tu despliegue de FACE, donde
el modelo de voz de FACE la convierte en texto. El audio no se guarda. El
registro de voz guarda tamaños, nunca palabras. El texto se convierte en tu
pregunta.
- **Panel del asistente.** Este micrófono usa el **reconocedor de voz propio de
tu teléfono**. La barra de comandos también lo usa cuando el servicio de voz de
FACE no responde. En ese caso tu voz va a ese reconocedor (en la mayoría de los
teléfonos Android, el de Google, bajo los términos de Google), y solo el texto
llega a FACE.
- **Las respuestas habladas** las produce la voz de FACE y se guardan en caché
en el despliegue, sin cifrar y sin vencimiento. Cuando la voz de FACE no
responde, el motor de texto a voz de tu teléfono lee la respuesta.

### En tu teléfono

- Tu **token de sesión** se guarda en el almacenamiento seguro de Android
respaldado por Keystore, y se borra al cerrar sesión.
- Una **caché local** de ejecuciones recientes y cambios pendientes se guarda en
el almacenamiento privado de la app, sin cifrar. Cerrar sesión la borra (solo
se conserva el ajuste de idioma). Está excluida de la copia de seguridad de
Android y de la transferencia entre dispositivos.

## Qué no recopila FACE

- **Ninguna ubicación.** La app no pide permiso de ubicación. El mapa muestra los
activos de tu organización a partir de sus propios datos, y FACE sirve el mapa
por sí mismo.
- **Ningún SDK de publicidad, analítica ni reporte de fallos.**
- **Ningún contacto, calendario, SMS, registro de llamadas ni galería de
fotos.** Los archivos llegan a FACE solo cuando tú los eliges.
- **Ninguna compra** dentro de la app descargada de Google Play.

Los permisos de Android de la app son: cámara, micrófono, ajustes de audio y
conexión Bluetooth (ambos solo para un auricular Bluetooth), internet y estado de la red.
El acceso a Bluetooth se pide solo cuando activas el modo manos libres, y FACE no lee, guarda ni envía nada sobre el auricular.

## Quién recibe tus datos

La app habla con un solo servidor: el despliegue de FACE de tu organización,
operado por Runink. Los modelos de lenguaje, visión y voz de FACE corren en
máquinas que opera Runink, o en las de tu organización cuando su plan así lo
indica. **Ningún proveedor externo de IA recibe tus fotos, tu voz ni tus
preguntas.**

La app también contacta a:

- **Google**, para iniciar sesión mediante los servicios de Google Play, solo si
eliges el inicio de sesión con Google;
- **el reconocedor de voz y el motor de texto a voz de tu teléfono**, en los
casos descritos arriba;
- **una app de mapas de tu teléfono**, solo cuando eliges abrir un destino en
ella.

Para tu organización, el despliegue también puede enviar consultas a buscadores
web públicos durante un análisis, y enviar un resultado que decidas compartir por
SMS o llamada de voz a través del proveedor de mensajería de tu
organización, después de que veas una vista previa y confirmes. No vendemos tus
datos ni los compartimos con fines publicitarios.

## Seguridad

- **En tránsito:** la app se conecta por TLS. Cada solicitud después de iniciar
sesión lleva tu token de sesión y se verifica contra tu organización, de modo
que los registros de una organización nunca se entregan a otra.
- **En reposo:** las cuentas, sesiones, credenciales de conexión y tablas de la
aplicación FACE están cifradas (cifrado de sobre AES-GCM). Dos excepciones: la
caché de respuestas habladas no está cifrada, y los nombres de archivo del
almacenamiento tampoco.

## Cuánto tiempo los guardamos

- Sesiones: 12 horas, o hasta que cierres sesión.
- Imágenes de la cámara en vivo y audio de voz: no se guardan.
- Resultados de evaluación, preguntas y texto de adjuntos: sin vencimiento
automático por ahora.
- Imágenes de evidencia: no se guardan salvo que el operador las active; en ese
caso se muestran durante 30 días como máximo.
- El registro de tu cuenta: hasta que lo elimines en la app o tu administrador
lo quite.

## Eliminar tu cuenta

En la app, abre **Ajustes › Cuenta › Tus datos › Eliminar mi cuenta**. El cuadro de diálogo
dice qué se elimina y qué conserva tu organización; escribe la dirección con la
que inicias sesión y elige **Eliminar mi cuenta para siempre**. El servidor
elimina el registro de tu cuenta, cierra todas tus sesiones y elimina los
seguimientos, las entradas del generador de escenarios y las conexiones de
correo sin terminar que te pertenecen; solo entonces la app cierra tu sesión y
borra este dispositivo. Si eres el único administrador de tu organización, se
niega, y si no se puede llegar al servidor, tu cuenta no se elimina. Los
registros que conserva tu organización muestran un código fijo
(`former-member-…`) en tu lugar. La
[página de eliminación de cuenta](https://runink.org/account-deletion/) describe
la misma vía y, si ya no puedes abrir la app, la solicitud por correo a
**contact@runink.org** con el asunto "Delete my FACE account", enviada desde la
dirección con la que inicias sesión.

El administrador de tu organización también puede quitarte, lo que elimina el
registro de tu cuenta y cierra tus sesiones. Los datos que pertenecen a tu
organización (ejecuciones, decisiones, resultados de evaluación) se eliminan a
pedido de tu organización.

Para saber qué se guarda sobre ti, o para corregirlo o exportarlo, escribe a
**contact@runink.org**.

## Niños

FACE es una consola empresarial. No está dirigida a niños.

## Este sitio web

Esta página está en docs.runink.org. Ese sitio usa Google Analytics solo si
aceptas su aviso de cookies. La app no.

## Cambios

Cuando cambie el funcionamiento de FACE, actualizaremos esta página y la fecha de
arriba.

## Contacto

Technologies Runink Inc., 4338 Av Papineau, Bureau 4, Montréal (Québec) H2H 1T4,
Canadá. Correo: **contact@runink.org**.
