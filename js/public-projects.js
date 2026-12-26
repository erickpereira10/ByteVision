
import {
    initializeApp,
    getApps,
    getApp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import { firebaseConfig } from "./firebase-config.js";

import {
    getFirestore,
    collection,
    getDocs,
    query,
    where
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const app = getApps().length
    ? getApp()
    : initializeApp(firebaseConfig);

const db = getFirestore(app);

const projectGrid = document.getElementById("projectGrid");

async function loadPublicProjects() {
    if (!projectGrid) return;

    try {
        const projectsQuery = query(
            collection(db, "projects"),
            where("published", "==", true)
        );

        const snapshot = await getDocs(projectsQuery);

        const projects = snapshot.docs.map(document => ({
            id: document.id,
            ...document.data()
        }));

        projects.sort((a, b) => {
            const dateA = a.createdAt?.toDate?.() || new Date(0);
            const dateB = b.createdAt?.toDate?.() || new Date(0);

            return dateB - dateA;
        });

        projectGrid.replaceChildren();

        if (projects.length === 0) {
            projectGrid.textContent =
                "Nenhum projeto publicado no momento.";
            return;
        }

        projects.forEach(project => {
            const card = document.createElement("article");
            card.className = "project-card";

            if (project.imageUrl) {
                try {
                    const imageUrl = new URL(project.imageUrl);

                    if (["https:", "http:"].includes(imageUrl.protocol)) {
                        const image = document.createElement("img");
                        image.src = imageUrl.href;
                        image.alt = project.title || "Projeto Byte Vision";
                        image.loading = "lazy";
                        card.appendChild(image);
                    }
                } catch {
                    console.warn("URL de imagem inválida:", project.imageUrl);
                }
            }

            const content = document.createElement("div");
            content.className = "project-content";

            const category = document.createElement("span");
            category.className = "project-category";
            category.textContent = project.category || "Projeto";

            const title = document.createElement("h3");
            title.textContent = project.title || "Projeto sem título";

            const description = document.createElement("p");
            description.textContent = project.description || "";

            content.append(category, title, description);

            if (project.projectUrl) {
                try {
                    const projectUrl = new URL(project.projectUrl);

                    if (["https:", "http:"].includes(projectUrl.protocol)) {
                        const link = document.createElement("a");
                        link.className = "project-link";
                        link.href = projectUrl.href;
                        link.target = "_blank";
                        link.rel = "noopener noreferrer";
                        link.textContent = "Ver projeto →";
                        content.appendChild(link);
                    }
                } catch {
                    console.warn("URL de projeto inválida:", project.projectUrl);
                }
            }

            card.appendChild(content);
            projectGrid.appendChild(card);
        });

    } catch (error) {
        console.error("Erro ao carregar projetos:", error);
        projectGrid.textContent =
            "Não foi possível carregar os projetos.";
    }
}

loadPublicProjects();
