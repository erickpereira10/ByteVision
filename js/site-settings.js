import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { getApps, getApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

const app = getApps().length ? getApp() : null;

if (!app) {
    console.error("Firebase não foi inicializado.");
} else {
    const db = getFirestore(app);

    async function loadSiteSettings() {
        try {
            const settingsRef = doc(db, "settings", "general");
            const settingsSnap = await getDoc(settingsRef);

            if (!settingsSnap.exists()) {
                console.warn("Configurações gerais não encontradas.");
                return;
            }

            const settings = settingsSnap.data();

            function updateText(id, value) {
                const element = document.getElementById(id);

                if (element && value) {
                    element.textContent = value;
                }
            }

            updateText("heroTitle", settings.heroTitle);
            updateText("heroDescription", settings.heroDescription);
            updateText("companyDescription", settings.companyDescription);
            updateText("footerText", settings.footerText);

            
            // Botões e informações complementares da página inicial

            const heroButton = document.getElementById("heroButton");

            if (heroButton && settings.heroButtonText) {
                heroButton.firstChild.nodeValue = settings.heroButtonText + " ";
            }

            const heroSecondaryButton = document.getElementById("heroSecondaryButton");

            if (heroSecondaryButton && settings.heroSecondaryButtonText) {
                heroSecondaryButton.textContent = settings.heroSecondaryButtonText;
            }

            updateText("heroTrustTitle", settings.heroTrustTitle);
            updateText("heroTrustDescription", settings.heroTrustDescription);


            // Nome e SEO da empresa
        if (settings.seoTitle) {
            document.title = settings.seoTitle;
        } else if (settings.companyName) {
            document.title = `${settings.companyName} | Tecnologia que transforma ideias`;
        }

        const metaDescription = document.querySelector(
            'meta[name="description"]'
        );

        if (metaDescription && settings.seoDescription) {
            metaDescription.setAttribute(
                "content",
                settings.seoDescription
            );
        }

            // WhatsApp
            if (settings.companyWhatsapp) {
                const number = settings.companyWhatsapp.replace(/\D/g, "");
                const whatsappUrl = `https://wa.me/${number}`;

                const contact = document.getElementById("whatsappContact");
                const floating = document.getElementById("whatsappFloat");

                if (contact) contact.href = whatsappUrl;
                if (floating) floating.href = whatsappUrl;

                updateText("whatsappNumber", settings.companyWhatsapp);
            }

            // Instagram
            if (settings.companyInstagram) {
                let instagram = settings.companyInstagram.trim();

                if (!instagram.startsWith("http")) {
                    instagram = `https://www.instagram.com/${instagram.replace("@", "")}/`;
                }

                const link = document.getElementById("instagramLink");
                if (link) link.href = instagram;
            }

            // E-mail
            const emailContact = document.getElementById("emailContact");

            if (settings.companyEmail) {
                const email = settings.companyEmail.trim();

                if (emailContact) {
                    emailContact.href = `mailto:${email}`;
                    emailContact.style.display = "";
                }

                updateText("emailAddress", email);
            } else if (emailContact) {
                emailContact.style.display = "none";
            }

        } catch (error) {
            console.error("Erro ao carregar configurações:", error);
        }
    }

    loadSiteSettings();
}