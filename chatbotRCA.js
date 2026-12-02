<script>
    document.addEventListener("DOMContentLoaded", async function () {

        if (window.__rcaChatInitialized) {
            return;
        }

        /* =========================================================
            ELEMENTOS DEL MODULO
        ========================================================= */

        const accessPanel = document.getElementById("rca-access-panel");

        const chatContent = document.getElementById("rca-chat-content");
        
        const accessButton = document.getElementById("rca-access-button");
        
        const emailInput = document.getElementById("rca-user-email");

        const chatContainer = document.getElementById("rca-chat-wrapper");

        const chatRCA = document.getElementById("rca-chatbot");

        const chatInterface = document.getElementById("rca-chat-interface");

        const input = document.getElementById("rca-chat-input");

        const button = document.getElementById("rca-chat-send");

        const messages = document.getElementById("rca-chat-messages");

        const initialMessagesHtml = messages.innerHTML;

        const logoutButton = document.getElementById("rca-logout");

        const userPanel = document.getElementById("rca-user-panel");

        const currentUser = document.getElementById("rca-current-user");
        

        if (!accessPanel || !chatContent || !accessButton || !emailInput ||!chatContainer || !chatRCA || !chatInterface || !input || !button || !messages || !logoutButton || !userPanel || !currentUser) {
            return;
        }

        window.__rcaChatInitialized = true;

        /* =========================================================
            URL BASE DE LAS APIS
        ========================================================= */

        const baseUrl = "https://controladorvotaciones.uv.cl/apptui_academicos/";

        /* =========================================================
            ENDPOINTS
        ========================================================= */

        const dailyCountUrl = baseUrl + "chatrca/daily-query-count"; //No requiere parámetros de entrada

        const queryRagUrl = baseUrl + "chatrca/query-rag"; //Sus parámetros son prompt, sessionId (RUT) y origen, todos String.

        const loginUrl = baseUrl + "acceso/accesoBotRCA" //Inicio de sesión, para generar token.

        /* =========================================================
            ESTADO DE LA SESIÓN
       ========================================================= */

        let queryInProgress = false;
        let queryTotal = 0;
        let queryLimit = 10;

        let authToken = null;
        let sessionId = null;
        let userEmail = sessionStorage.getItem("rcaUserEmail") || null;
        
        if (userEmail) {

            currentUser.textContent = userEmail;

            userPanel.style.display = "flex";

            const loginOk = await initializeChat();
            
            if (!loginOk) {
                return;
            }

            accessPanel.style.display = "none";

            chatContent.style.display = "flex";

            initializeChat();

        }
        
        
    /* =========================================================
        VALIDAR CORREO
    ========================================================= */
        function validateEmail(email) {
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        }

        
    /* =========================================================
        RESTAURAR BOTÓN DE ACCESO
    ========================================================= */        

        function restoreAccessButton() {

            accessButton.disabled = false;

            accessButton.style.opacity = "1";

            accessButton.style.cursor = "pointer";

            accessButton.innerHTML = "Ingresar";
        }

    
    /* =========================================================
        CLICK VALIDACIÓN
    ========================================================= */
        accessButton.addEventListener("click", async function () {
            hideLoginError();
           
            accessButton.disabled = true;

            accessButton.style.opacity = "0.7";

            accessButton.style.cursor = "not-allowed";

            accessButton.innerHTML = "⏳ Validando acceso...";
            
            const email = emailInput.value.trim().toLowerCase();
            try{
                 if (!validateEmail(email)) {

                showLoginError("Ingrese un correo electrónico válido.");
                    return;
                }

                userEmail = email;

                const loginOk = await initializeChat();

                if (!loginOk) {

                    showLoginError("No fue posible autenticar el correo ingresado.");

                    return;
                
                }

                sessionStorage.setItem("rcaUserEmail", email);

                accessPanel.style.display = "none";

                chatContent.style.display = "flex";

                currentUser.textContent = userEmail;

                userPanel.style.display = "flex";
            } finally {
                restoreAccessButton();
            }
           

        });

    /* =========================================================
        MOSTRAR ERROR DE LOGIN
    ========================================================= */

        function showLoginError(message) {

            const error =
                document.getElementById(
                    "rca-login-error"
                );

            error.textContent = message;

            error.style.display = "block";

        }

        function hideLoginError() {

            document.getElementById("rca-login-error").style.display = "none";
        }

    /* =========================================================
        LOGOUT
    ========================================================= */
        logoutButton.addEventListener("click", function () {

            sessionStorage.removeItem(
                "rcaUserEmail"
            );

            userEmail = null;
            authToken = null;
            sessionId = null;

            emailInput.value = "";

            userPanel.style.display = "none";

            accessPanel.style.display = "flex";

            chatContent.style.display = "none";

            messages.innerHTML = "";

            resetChatUI();

        });
        document.getElementById("rca-access-button")

    /* =========================================================
        AUTENTICACIÓN RCA
    ========================================================= */
    async function loginRCA() {

        try {

            const response = await fetch(loginUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    "Authorization": authToken
                },
                body: new URLSearchParams({
                    arg: JSON.stringify({

                        email: userEmail,
                        contrasena: "Ciduv2025@.",
                    })
                })
            });

            if (!response.ok) {
                throw new Error("Error HTTP " + response.status);
            }
            const result = await response.json();
            
            if (
                !result ||
                result.status !== "OK" ||
                !result.data ||
                !result.data.user ||
                !result.data.token
            ) {
                console.error("Respuesta de autenticación inválida.", result);
                throw new Error("Respuesta de autenticación inválida.");
            }

            authToken = result.data.token;
            sessionId = result.data.user.rut;

            return true;

        } catch (error) {

            authToken = null;
            sessionId = null;

            return false;
        }
    }


        /* =========================================================
            IDENTIFICADOR DEL DISPOSITIVO
        ========================================================= */

        let deviceId = sessionStorage.getItem( "rcaChatDeviceId");

        if (!deviceId) {

            if ( window.crypto && typeof window.crypto.randomUUID === "function") {

                deviceId = window.crypto.randomUUID();

            } else {

                deviceId = String(Date.now()) + String(Math.floor(Math.random() * 100000));
            }

            sessionStorage.setItem("rcaChatDeviceId", deviceId);
        }


        /* =========================================================
            UTILIDADES
        ========================================================= */

        function escapeHtml(text) {

            const div = document.createElement("div");

            div.textContent = String(text);

            return div.innerHTML;
        }

        /*
        * Lee respuestas JSON o texto plano.
        */
        async function readResponse(response) {

            const contentType = response.headers.get("content-type") || "";

            if (contentType.includes("application/json")) {

                return await response.json();
            
            }

            return await response.text();
        }

        /*
        * Extrae "data" cuando la respuesta
        * viene envuelta en {status, data}.
        */
        function unwrapData(result) {

            if (result && typeof result === "object" && Object.prototype.hasOwnProperty.call(result,"data")) {

                return result.data;

            }

            return result;

        }

        /*
        * Detecta respuestas con:
        * {status: "ERROR", ... }
        */
        function responseIndicatesError(result) {

            return (result && typeof result === "object" && result.status && String(result.status).toUpperCase() !== "OK");
        }

        function normalizeBotAnswer(data) {

            let answer = "";

            /*
            * Si la respuesta viene como objeto JSON
            * y contiene la propiedad "answer".
            */
            if (data && typeof data === "object" && typeof data.answer === "string") {
                answer = data.answer;
            } else if (typeof data === "string") {
                answer = data;
            } else {
            answer = String(data ?? "");
            }
            return answer;
        }

        /* =========================================================
            SCROLL AL ÚLTIMO MENSALE
        ========================================================= */
        function scrollMessagesToBottom() {

            const messages = document.getElementById("rca-chat-messages");

            messages.scrollTop = messages.scrollHeight;
        }

        /* =========================================================
            CONTADOR DE CONSULTAS
        ========================================================= */

        function updateQueryCounter() {
            const counter = document.getElementById("rca-query-counter");

            if (!counter) {
                return;
            }
            let restantes = queryLimit - queryTotal;
            counter.textContent = "Preguntas restantes: " + restantes + " de " + queryLimit;
            const counterBar = document.getElementById("rca-counter");

            if (!counterBar) {
                return;
            }
            if (queryTotal >= queryLimit) {
                counterBar.style.background = "#fff1f0";
                counterBar.style.color = "#b42318";
            } else {
                counterBar.style.background = "#eef7fa";
                counterBar.style.color = "#003c57";
            }
        }

        function ensureQueryCounter() {
            let counter = document.getElementById("rca-counter");

            if (!counter) {

                counter = document.createElement("div");

                counter.id = "rca-counter";

                counter.style.cssText =
                "padding:8px 15px;" +
                "background:#eef7fa;" +
                "color:#005b96;" +
                "font-size:13px;" +
                "border-bottom:1px solid #ddd;" +
                "display:flex;" +
                "align-items:center;" +
                "justify-content:space-between;" +
                "gap:15px;" +
                "box-sizing:border-box;";
                // Texto del contador
                const counterText = document.createElement("span");

                counterText.id = "uv-chat-query-counter-text";
                let restantes = queryLimit - queryTotal;
                counterText.textContent = "Preguntas restantes: " + restantes + " de " + queryLimit;

                counter.appendChild(counterText);
    
            }

            return counter;
        }

        function disableChatByLimit() {

            input.disabled = true;
            button.disabled = true;

            input.placeholder = "Lí­mite diario de consultas alcanzado";

            button.style.background = "#b8b8b8";

            button.style.color = "#ffffff";

            button.style.cursor = "not-allowed";

            button.style.opacity = "0.8";
        }

        function enableChat() {

            input.disabled = false;
            button.disabled = false;

            input.placeholder ="Escribe tu mensaje...";
            button.style.background = "#003c57";
            button.style.color = "#ffffff";
            button.style.cursor = "pointer";
            button.style.opacity = "1";
        }


        async function refreshQueryCount() {

            try {

                const response = await fetch( dailyCountUrl,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                        "Authorization": authToken
                    }
                }
                );

                if (!response.ok) {

                    throw new Error("Error HTTP " + response.status);
                }

                const result = await readResponse(response);

                if (responseIndicatesError(result)) {
                    throw new Error("La API devolviÃ³ un estado distinto de OK.");
                }
                const data = unwrapData(result);
                if ( !data || typeof data.total === "undefined" || typeof data.limit === "undefined") {
                    throw new Error("La respuesta no contiene total y limit.");
                }

                queryTotal = Number(data.total);
                queryLimit = Number(data.limit);
                updateQueryCounter();

                if (queryTotal >= queryLimit) {

                    disableChatByLimit();
                    return false;
                }

                enableChat();

                return true;

            } catch (error) {

                console.error("Error al consultar lÃ­mite diario:", error);
            // Permitir uso del chat aunque falle el contador
                queryTotal = 0;
                queryLimit = 10;

                updateQueryCounter();
                enableChat();

                return true;
            }
        }

        /* =========================================================
            MARKDOWN DE LAS RESPUESTAS
        ========================================================= */

        function renderInlineMarkdown(text) {

            return escapeHtml(text)
            .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
            .replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>")
            .replace(/`([^`]+)`/g, "<code>$1</code>");
        }


        function renderMarkdown(markdown) {

            const lines = String(markdown).split(/\r?\n/);
            let html = "";
            let inList = false;

            function closeList() {

                if (inList) {
                    html += "</ul>";
                    inList = false;
                }

            }

            lines.forEach(function (line) {

                const trimmed = line.trim();

                if (!trimmed) {
                    closeList();
                    return;
                }

                if (trimmed.startsWith("### ")) {

                    closeList();

                    html +=
                        '<h4 style="margin:12px 0 6px;">' +
                        renderInlineMarkdown(trimmed.substring(4)) + '</h4>';
                    return;
                }

                if (trimmed.startsWith("## ")) {

                    closeList();

                    html +=
                        '<h3 style="margin:14px 0 7px;">' +
                        renderInlineMarkdown(trimmed.substring(3)) + '</h3>';

                    return;
                }

                if (trimmed.startsWith("# ")) {

                    closeList();

                    html +=
                        '<h2 style="margin:16px 0 8px;">' + renderInlineMarkdown(trimmed.substring(2)) + '</h2>';

                    return;
                }

                if (trimmed.startsWith("- ")) {

                    if (!inList) {

                        html += '<ul style="margin:8px 0 12px;padding-left:22px;">';

                        inList = true;
                    }

                    html +=
                        "<li>" +
                        renderInlineMarkdown(trimmed.substring(2)) + "</li>";

                    return;
                }

                closeList();

                html +=
                    '<div style="margin-bottom:10px;line-height:1.5;">' + renderInlineMarkdown(trimmed) + "</div>";

            });

            closeList();

            return html;
        }

        /* =========================================================
            AGREGAR MENSAJES AL CHAT (USUARIO)
        ========================================================= */

        function addUserMessage(text) {
            const wrapper = document.createElement("div");
            wrapper.style.width = "100%";
            wrapper.style.display = "flex";
            wrapper.style.flexDirection = "column";
            wrapper.style.alignItems = "flex-end";
            wrapper.style.marginBottom = "18px";

            // Encabezado con avatar + identificador
            const header = document.createElement("div");
            header.style.display = "flex";
            header.style.alignItems = "center";
            header.style.gap = "10px";
            header.style.marginBottom = "6px";

            // Avatar
            const avatar = document.createElement("div");
            avatar.style.width = "50px";
            avatar.style.height = "50px";
            avatar.style.borderRadius = "50%";
            avatar.style.background = "#eef7fa";
            avatar.style.display = "flex";
            avatar.style.alignItems = "center";
            avatar.style.justifyContent = "center";
            avatar.style.fontSize = "25px";
            avatar.style.flexShrink = "0";
            avatar.style.boxSizing = "border-box";

            avatar.textContent = "👤";

            // Identificador
            const label = document.createElement("div");

            label.textContent = "Tú";
            label.style.color = "#003c57";
            label.style.fontWeight = "bold";
            label.style.fontSize = "14px";

            header.appendChild(avatar);
            header.appendChild(label);

            // Mensaje
            const message = document.createElement("div");

            message.textContent = text;

            message.style.maxWidth = "80%";
            message.style.width = "fit-content";
            message.style.boxSizing = "border-box";
            message.style.padding = "10px 14px";
            message.style.borderRadius = "12px 12px 0 12px";
            message.style.background = "#eef7fa";
            message.style.color = "#333";
            message.style.textAlign = "left";
            message.style.lineHeight = "1.5";

            wrapper.appendChild(header);
            wrapper.appendChild(message);

            messages.appendChild(wrapper);
            messages.scrollTop = messages.scrollHeight;
            scrollMessagesToBottom();
        }

        /* =========================================================
            AGREGAR MENSAJES AL CHAT (BOT)
        ========================================================= */

        function addBotMessage(text) {
            const wrapper = document.createElement("div");

            wrapper.style.width = "100%";
            wrapper.style.display = "flex";
            wrapper.style.flexDirection = "column";
            wrapper.style.alignItems = "flex-start";
            wrapper.style.marginBottom = "18px";

            // Encabezado con avatar + identificador
            const header = document.createElement("div");

            header.style.display = "flex";
            header.style.alignItems = "center";
            header.style.gap = "10px";
            header.style.marginBottom = "6px";

            // Avatar
            const avatar = document.createElement("div");

            avatar.style.width = "50px";
            avatar.style.height = "50px";
            avatar.style.borderRadius = "50%";
            avatar.style.background = "#144d7a";
            avatar.style.display = "flex";
            avatar.style.alignItems = "center";
            avatar.style.justifyContent = "center";
            avatar.style.fontSize = "25px";
            avatar.style.flexShrink = "0";
            avatar.style.boxSizing = "border-box";

            avatar.textContent = "💬";

        // Identificador
            const label = document.createElement("div");

            label.textContent = "Asistente RCA";
            label.style.color = "#003c57";
            label.style.fontWeight = "bold";
            label.style.fontSize = "14px";

            header.appendChild(avatar);
            header.appendChild(label);

            // Mensaje
            const message = document.createElement("div");

            message.style.maxWidth = "90%";
            message.style.width = "fit-content";
            message.style.boxSizing = "border-box";
            message.style.padding = "10px 14px";
            message.style.borderRadius = "12px 12px 12px 0";
            message.style.background = "#fff";
            message.style.color = "#333";
            message.style.textAlign = "left";
            message.style.lineHeight = "1.6";

            message.innerHTML = renderMarkdown(text);

            // Corrige enlaces que pudieran venir como /https://...
            const links = message.querySelectorAll("a[href]");
            
                links.forEach(link => {
                const href = link.getAttribute("href");

            if (href && /^\/https?:\/\//i.test(href)) {
                link.setAttribute("href", href.substring(1));
                }
                });

            wrapper.appendChild(header);
            wrapper.appendChild(message);

            messages.appendChild(wrapper);
            messages.scrollTop = messages.scrollHeight;
            scrollMessagesToBottom();
        }

        /* =========================================================
            ENVIAR PREGUNTA A SERVICIO BOT RCA -> n8n
        ========================================================= */

        async function sendMessage(customMessage = null) {

            const suggestions = document.getElementById("rca-suggestions");

            if (suggestions) {
                suggestions.style.display = "none";
            }

            const message = customMessage
            ? customMessage.trim()
            : input.value.trim();

            if (!message) {
                return;
            }

            if (!customMessage) {
                input.value = "";
            }

            if (queryInProgress) {
                return;
            }

            /*
            * Verificamos el límite justo antes
            * de consumir una consulta.
            */
            const canUseChat = await refreshQueryCount();

            if (!canUseChat) {

                addBotMessage(
                    "Has alcanzado el límite diario de 10 consultas."
                );
                return;
            }

            addUserMessage(message);

            input.value = "";


            queryInProgress = true;
            button.disabled = true;
            button.innerText = "⌛";

            try {

                if (authToken) {
                    console.log("partes JWT:", authToken.split(".").length);
                }
                const response = await fetch(queryRagUrl,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                        "Authorization": authToken
                    },

                    body: new URLSearchParams({
                        arg: JSON.stringify({
                            prompt: message,
                            sessionId: sessionId, //Rut del usuario
                            origen: "portal_academico" //prueba_web para Joomla y portal_academico para Portal académico
                    })
                }
                );
                if (!response.ok) {
                    throw new Error("Error HTTP " + response.status);
                }

                /*
                * query-rag devuelve texto plano.
                */
                let answerText = await response.text();

                let answer = answerText;

                try {

                    const parsed = JSON.parse(answerText);

                    if (parsed.respuesta) {
                        answer = parsed.respuesta;
                    }

                } catch (e) {

                    console.warn("La respuesta no es JSON:", e);

                }

                if (!answer.trim()) {
                    throw new Error("query-rag devolvio una respuesta vaci­a.");
                }

                /*
                * Respuesta del Bot, pasa al renderizado
                */
                addBotMessage(answer);

            } catch (error) {

                console.error("Error al consultar query-rag:", error);
                addBotMessage("Lo siento, ocurrió un problema al procesar tu consulta.");

            } finally {
                /*
                * Después de cada consulta,
                * actualizamos el contador.
                */
                await refreshQueryCount();
                queryInProgress = false;
                
                if (queryTotal < queryLimit) {
                    button.disabled = false;

                } else {
                    disableChatByLimit();
                }
                button.innerText = "➜";
                if (!button.disabled) {
                    input.focus();
                }
            }
        }

        /* =========================================================
            INICIALIZA CHAT
        ========================================================= */
        async function initializeChat() {

            const loginOk =
                await loginRCA();

            if (!loginOk) {

                return false;

            }

            await refreshQueryCount();

            if (queryTotal >= queryLimit) {

                disableChatByLimit();

            } else {

                enableChat();

            }

            return true;

        }

        /* =========================================================
            PREGUNTAS SUGERIDAS
        ========================================================= */
        function bindSuggestionEvents() {

            document
            .querySelectorAll(".rca-chip")
            .forEach(chip => {

            chip.addEventListener("click", () => {

                sendMessage(
                    chip.dataset.question
                );

            });

            });
        }

        /* =========================================================
            RESET UI DEL CHAT
       ========================================================= */

        function resetChatUI() {
            messages.innerHTML = initialMessagesHtml;

            input.value = "";

            queryTotal = 0;
            queryLimit = 10;

            updateQueryCounter();

            bindSuggestionEvents();
        }


        bindSuggestionEvents();

        /* =========================================================
            INICIALIZACION
        ========================================================= */

        // Eventos principales del chat
        button.addEventListener("click", sendMessage);
            input.addEventListener("keydown", (e) => {
                if (e.key === "Enter") {
                    e.preventDefault();
                    sendMessage();
                }
            });

            // Inicializar componente
        updateQueryCounter();

    });
</script>
