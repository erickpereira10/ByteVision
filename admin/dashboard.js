
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
    getAuth,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
    getFirestore,
    collection,
    getDocs,
    doc,
    getDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    setDoc,
    serverTimestamp,
    query,
    orderBy,
    writeBatch,
    where
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

import { firebaseConfig } from "../js/firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const $ = id => document.getElementById(id);

let user;
let items = [];
let categoryItems = [];


async function logActivity(action, projectTitle, projectId = "") {
    try {
        await addDoc(collection(db, "activity_logs"), {
            action,
            projectTitle,
            projectId,
            userEmail: user?.email || "Administrador",
            userId: user?.uid || "",
            createdAt: serverTimestamp()
        });
    } catch (error) {
        console.error("Erro ao registrar atividade:", error);
    }
}


// Verificação do administrador
onAuthStateChanged(auth, async u => {
    if (!u) {
        location.href = "login.html";
        return;
    }

    user = u;

    try {
        const adminDoc = await getDoc(doc(db, "admins", u.uid));

        if (!adminDoc.exists()) {
            await signOut(auth);
            return;
        }

        $("adminEmail").textContent = u.email;
        await load();
        await loadCategories();
        await loadActivityHistory();
        await loadSettings();

    } catch (e) {
        $("projectList").textContent = e.message;
    }
});

// Sair do painel
$("logoutBtn").onclick = () => signOut(auth);

// Carregar projetos
async function load() {
    const snapshot = await getDocs(
        query(collection(db, "projects"), orderBy("createdAt", "desc"))
    );

    items = snapshot.docs.map(d => ({
        id: d.id,
        ...d.data()
    }));
   
function updateCategoryFilter() {
    const select = $("filterCategory");
    const current = select.value;

    const categories = [
        ...new Set([
            ...categoryItems.map(c => c.name),
            ...items.map(p => p.category?.trim()).filter(Boolean)
        ])
    ].sort();

    select.innerHTML =
        '<option value="all">Todas as categorias</option>';

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        select.appendChild(option);
    });

    select.value = categories.includes(current) ? current : "all";
}


    const published = items.filter(x => x.published).length;
const drafts = items.length - published;

$("totalCount").textContent = items.length;
$("publishedCount").textContent = published;
$("draftCount").textContent = drafts;

updateChart(published, drafts);

    render();
}




function updateCategoryFilter() {
    const select = $("filterCategory");
    const current = select.value;

    const categories = [...new Set(
        items
            .map(p => p.category?.trim())
            .filter(Boolean)
    )];

    select.innerHTML = '<option value="all">Todas as categorias</option>';

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        select.appendChild(option);
    });

    select.value = categories.includes(current) ? current : "all";
}

function getFilteredItems() {
    const search = $("searchProject").value.trim().toLowerCase();
    const status = $("filterStatus").value;
    const category = $("filterCategory").value;

    return items.filter(p => {
        const matchesName = (p.title || "")
            .toLowerCase()
            .includes(search);

        const matchesStatus =
            status === "all" ||
            (status === "published" && p.published) ||
            (status === "draft" && !p.published);

        const matchesCategory =
            category === "all" || p.category === category;

        return matchesName && matchesStatus && matchesCategory;
    });
}

$("searchProject").addEventListener("input", render);
$("filterStatus").addEventListener("change", render);
$("filterCategory").addEventListener("change", render);

function updateChart(published, drafts) {
    const total = published + drafts;

    const publishedPercent = total
        ? (published / total) * 100
        : 0;

    const draftPercent = total
        ? (drafts / total) * 100
        : 0;

    $("chartPublishedCount").textContent = published;
    $("chartDraftCount").textContent = drafts;

    $("publishedBar").style.width = publishedPercent + "%";
    $("draftBar").style.width = draftPercent + "%";
}


async function loadCategories() {
    const snapshot = await getDocs(
        query(collection(db, "categories"), orderBy("name"))
    );

    categoryItems = snapshot.docs.map(d => ({
        id: d.id,
        ...d.data()
    }));

    renderCategories();
    updateCategoryFilter();
    updateProjectCategories();
}


async function loadActivityHistory() {
    const list = $("activityList");
    list.textContent = "Carregando histórico...";

    try {
        const snapshot = await getDocs(
            query(
                collection(db, "activity_logs"),
                orderBy("createdAt", "desc")
            )
        );

        if (snapshot.empty) {
            list.textContent = "Nenhuma atividade registrada.";
            return;
        }

        list.innerHTML = "";

        snapshot.docs.slice(0, 50).forEach(document => {
            const activity = document.data();

            const row = document.createElement("div");
            row.className = "activity-row";

            const info = document.createElement("div");

            const title = document.createElement("strong");
            title.textContent = activity.action || "Atividade";

            const details = document.createElement("p");
            details.textContent =
                `${activity.projectTitle || "Projeto"} · ` +
                `${activity.userEmail || "Administrador"}`;

            const date = document.createElement("small");
            date.textContent = formatDate(activity.createdAt);

            info.append(title, details, date);
            row.appendChild(info);
            list.appendChild(row);
        });

    } catch (error) {
        list.textContent = "Erro ao carregar histórico: " + error.message;
    }
}



async function loadSettings() {
    try {
        const settingsRef = doc(db, "settings", "general");
        const snapshot = await getDoc(settingsRef);

        if (!snapshot.exists()) return;

        const data = snapshot.data();

        $("companyName").value = data.companyName || "";
        $("companyDescription").value = data.companyDescription || "";
        $("heroTitle").value = data.heroTitle || "";
        $("heroDescription").value = data.heroDescription || "";
        $("companyWhatsapp").value = data.companyWhatsapp || "";
        $("companyInstagram").value = data.companyInstagram || "";
        $("companyEmail").value = data.companyEmail || "";
        $("footerText").value = data.footerText || "";

        // Configurações SEO
        $("seoTitle").value = data.seoTitle || "";
        $("seoDescription").value = data.seoDescription || "";

        $("heroButtonText").value = data.heroButtonText || "Quero um projeto";
        $("heroSecondaryButtonText").value = data.heroSecondaryButtonText || "Ver projetos";
        $("heroTrustTitle").value = data.heroTrustTitle || "Projetos sob medida";
        $("heroTrustDescription").value = data.heroTrustDescription || "Do planejamento à entrega";

    } catch (error) {
        $("settingsMessage").textContent =
            "Erro ao carregar configurações: " + error.message;
    }
}



$("settingsForm").onsubmit = async event => {
    event.preventDefault();

    const button = $("settingsForm").querySelector("button[type='submit']");
    const message = $("settingsMessage");

    button.disabled = true;
    message.textContent = "Salvando configurações...";

    try {
        const data = {
            companyName: $("companyName").value.trim(),
            companyDescription: $("companyDescription").value.trim(),
            heroTitle: $("heroTitle").value.trim(),
            heroDescription: $("heroDescription").value.trim(),
            heroButtonText: $("heroButtonText").value.trim(),
            heroSecondaryButtonText: $("heroSecondaryButtonText").value.trim(),
            heroTrustTitle: $("heroTrustTitle").value.trim(),
            heroTrustDescription: $("heroTrustDescription").value.trim(),
            companyWhatsapp: $("companyWhatsapp").value.trim(),
            companyInstagram: $("companyInstagram").value.trim(),
            companyEmail: $("companyEmail").value.trim(),
            footerText: $("footerText").value.trim(),

            // Configurações SEO
            seoTitle: $("seoTitle").value.trim(),
            seoDescription: $("seoDescription").value.trim(),

            updatedAt: serverTimestamp(),
            updatedBy: user.uid
        };

        await setDoc(doc(db, "settings", "general"), data);

        message.textContent = "Configurações salvas com sucesso!";

    } catch (error) {
        message.textContent =
            "Erro ao salvar: " + error.message;
    } finally {
        button.disabled = false;
    }
};



function renderCategories() {
    const list = $("categoryList");
    list.innerHTML = "";

    if (!categoryItems.length) {
        list.textContent = "Nenhuma categoria cadastrada.";
        return;
    }

    categoryItems.forEach(category => {
        const row = document.createElement("div");
        row.className = "category-row";

        const name = document.createElement("strong");
        name.textContent = category.name;

        const actions = document.createElement("div");
        actions.className = "row-actions";

        // Botão editar
        const edit = document.createElement("button");
        edit.className = "secondary";
        edit.textContent = "Editar";

        edit.onclick = async () => {
            const newName = prompt(
                "Digite o novo nome da categoria:",
                category.name
            );

            if (newName === null) return;

            const trimmedName = newName.trim();

            if (!trimmedName) {
                alert("O nome da categoria não pode ficar vazio.");
                return;
            }

            if (trimmedName.length > 50) {
                alert("O nome deve ter no máximo 50 caracteres.");
                return;
            }

            const duplicate = categoryItems.some(c =>
                c.id !== category.id &&
                c.name.toLowerCase() === trimmedName.toLowerCase()
            );

            if (duplicate) {
                alert("Já existe uma categoria com esse nome.");
                return;
            }

            if (trimmedName === category.name) return;

            try {
                const batch = writeBatch(db);

                // Atualiza a categoria
                batch.update(
                    doc(db, "categories", category.id),
                    { name: trimmedName }
                );

                // Atualiza os projetos associados
                items
                    .filter(p => p.category === category.name)
                    .forEach(project => {
                        batch.update(
                            doc(db, "projects", project.id),
                            {
                                category: trimmedName,
                                updatedAt: serverTimestamp()
                            }
                        );
                    });

                await batch.commit();

                $("categoryMessage").textContent =
                    "Categoria atualizada com sucesso!";

                await load();
                await loadCategories();

            } catch (error) {
                alert("Erro ao editar categoria: " + error.message);
            }
        };

        // Botão excluir
        const del = document.createElement("button");
        del.className = "danger";
        del.textContent = "Excluir";

        del.onclick = async () => {
            if (!confirm(`Excluir a categoria "${category.name}"?`)) {
                return;
            }

            try {
                await deleteDoc(doc(db, "categories", category.id));

                $("categoryMessage").textContent = "Categoria excluída!";
                await loadCategories();

            } catch (error) {
                $("categoryMessage").textContent =
                    "Erro: " + error.message;
            }
        };

        actions.append(edit, del);
        row.append(name, actions);
        list.appendChild(row);
    });
}


// Cadastrar categoria
$("categoryForm").onsubmit = async event => {
    event.preventDefault();

    const name = $("categoryName").value.trim();
    const message = $("categoryMessage");

    if (!name) return;

    try {
        const exists = categoryItems.some(
            category => category.name.toLowerCase() === name.toLowerCase()
        );

        if (exists) {
            message.textContent = "Essa categoria já existe.";
            return;
        }

        await addDoc(collection(db, "categories"), {
            name,
            createdAt: serverTimestamp(),
            createdBy: user.uid
        });

        $("categoryForm").reset();
        message.textContent = "Categoria cadastrada com sucesso!";

        await loadCategories();

    } catch (error) {
        message.textContent = "Erro: " + error.message;
    }
};



function updateProjectCategories() {
    const select = $("category");
    const current = select.value;

    select.innerHTML =
        '<option value="">Selecione uma categoria</option>';

    categoryItems.forEach(category => {
        const option = document.createElement("option");

        option.value = category.name;
        option.textContent = category.name;

        select.appendChild(option);
    });

    // Preserva uma categoria já utilizada em projetos antigos.
    const usedCategories = [
        ...new Set(
            items.map(p => p.category?.trim()).filter(Boolean)
        )
    ];

    usedCategories.forEach(name => {
        const exists = [...select.options].some(
            option => option.value === name
        );

        if (!exists) {
            const option = document.createElement("option");
            option.value = name;
            option.textContent = name + " (antiga)";
            select.appendChild(option);
        }
    });

    select.value = current;
}


function formatDate(timestamp) {
    if (!timestamp) return "Não informado";

    const date = timestamp.toDate
        ? timestamp.toDate()
        : new Date(timestamp);

    return date.toLocaleString("pt-BR");
}

function viewProject(p) {
    $("detailTitle").textContent = p.title || "Sem título";
    $("detailCategory").textContent = p.category || "Sem categoria";
    $("detailDescription").textContent =
        p.description || "Sem descrição.";

    $("detailStatus").textContent =
        p.published ? "Publicado" : "Rascunho";

    $("detailCreated").textContent = formatDate(p.createdAt);
    $("detailUpdated").textContent = formatDate(p.updatedAt);

    const image = $("detailImage");

    image.style.display = "none";
    image.removeAttribute("src");

    if (p.imageUrl) {
        image.src = p.imageUrl;
        image.onload = () => image.style.display = "block";
    }

    const link = $("detailLink");

    if (p.projectUrl) {
        link.href = p.projectUrl;
        link.style.display = "inline-block";
    } else {
        link.removeAttribute("href");
        link.style.display = "none";
    }

    $("projectModal").classList.add("active");
}

function closeProjectModal() {
    $("projectModal").classList.remove("active");
}

$("closeProjectModal").onclick = closeProjectModal;

$("projectModal").onclick = event => {
    if (event.target.id === "projectModal") {
        closeProjectModal();
    }
};



// Mostrar projetos

function render() {
    const el = $("projectList");
    el.innerHTML = "";

    if (!items.length) {
        el.textContent = "Nenhum projeto cadastrado.";
        return;
    }

    const filteredItems = getFilteredItems();

if (!filteredItems.length) {
    el.textContent = "Nenhum projeto encontrado.";
    return;
}

filteredItems.forEach(p => {
        const row = document.createElement("article");
        row.className = "project-row";

        // Miniatura
        const img = document.createElement("img");
        img.className = "project-thumb";
        img.alt = "Imagem de " + p.title;
        img.src = p.imageUrl || "";
        img.style.display = p.imageUrl ? "block" : "none";

        img.onerror = () => {
            img.style.display = "none";
        };

        // Informações
        const info = document.createElement("div");
        info.className = "project-info";

        const title = document.createElement("strong");
        const meta = document.createElement("small");

        title.textContent = p.title;

        meta.textContent =
            (p.category || "Projeto") +
            " · " +
            (p.published ? "Publicado" : "Rascunho")+
    " · Criado: " + formatDate(p.createdAt) +
    " · Atualizado: " + formatDate(p.updatedAt);

        info.append(title, meta);

        // Ações
       
const actions = document.createElement("div");
actions.className = "row-actions";

// Botão visualizar
const view = document.createElement("button");
view.className = "secondary";
view.textContent = "Visualizar";
view.onclick = () => viewProject(p);

// Botão editar
const edit = document.createElement("button");
edit.className = "secondary";
edit.textContent = "Editar";
edit.onclick = () => fill(p);

// Botão excluir
const del = document.createElement("button");
del.className = "danger";
del.textContent = "Excluir";
del.onclick = () => remove(p);


// Botão duplicar
const duplicate = document.createElement("button");
duplicate.className = "secondary";
duplicate.textContent = "Duplicar";
duplicate.onclick = () => duplicateProject(p);

actions.append(view, edit, duplicate, del);



        row.append(img, info, actions);
        el.append(row);
    });
}



function showImagePreview(url) {
    const preview = $("imagePreview");
    preview.innerHTML = "";

    if (!url) {
        preview.textContent = "Pré-visualização da imagem";
        return;
    }

    const img = document.createElement("img");

    img.src = url;
    img.alt = "Pré-visualização do projeto";

    img.onload = () => {
        preview.innerHTML = "";
        preview.appendChild(img);
    };

    img.onerror = () => {
        preview.textContent = "Não foi possível carregar a imagem.";
    };

    preview.appendChild(img);
}

// Preencher formulário para edição
function fill(p) {
    $("projectId").value = p.id;
    $("title").value = p.title || "";
    $("category").value = p.category || "";
    $("description").value = p.description || "";
    $("projectUrl").value = p.projectUrl || "";
    $("imageUrl").value = p.imageUrl || "";
    $("published").checked = !!p.published;

    $("formTitle").textContent = "Editar projeto";
    $("saveBtn").textContent = "Atualizar";

    $("imagePreview").textContent =
        showImagePreview(p.imageUrl || "");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Limpar formulário
function clear() {
    $("projectForm").reset();

    $("projectId").value = "";
    $("formTitle").textContent = "Adicionar projeto";
    $("saveBtn").textContent = "Salvar projeto";
    showImagePreview("");
    $("formMessage").textContent = "";
}

$("cancelBtn").onclick = clear;

// Atualizar indicação da imagem
$("imageUrl").oninput = () => {
    showImagePreview($("imageUrl").value.trim());
};

// Salvar projeto
$("projectForm").onsubmit = async e => {
    e.preventDefault();

    $("saveBtn").disabled = true;

    const msg = $("formMessage");
    msg.textContent = "Salvando...";

    try {
        const id = $("projectId").value;
        const imageUrl = $("imageUrl").value.trim();

        // Validar URL da imagem
        if (imageUrl) {
            const parsedUrl = new URL(imageUrl);

            if (!["https:", "http:"].includes(parsedUrl.protocol)) {
                throw new Error("Informe uma URL válida para a imagem.");
            }
        }

        const data = {
            title: $("title").value.trim(),
            category: $("category").value.trim(),
            description: $("description").value.trim(),
            projectUrl: $("projectUrl").value.trim(),
            imageUrl,
            published: $("published").checked,
            updatedAt: serverTimestamp()
        };

        
if (id) {
    await updateDoc(doc(db, "projects", id), data);

    await logActivity(
        "Projeto editado",
        data.title,
        id
    );

} else {
    const newProject = await addDoc(
        collection(db, "projects"),
        {
            ...data,
            createdAt: serverTimestamp()
        }
    );

    await logActivity(
        "Projeto criado",
        data.title,
        newProject.id
    );
}


        clear();
        msg.textContent = "Projeto salvo com sucesso!";

        await load();

    } catch (err) {
        msg.textContent = "Erro: " + err.message;

    } finally {
        $("saveBtn").disabled = false;
    }
};


async function duplicateProject(p) {
    if (!confirm(`Deseja duplicar o projeto "${p.title}"?`)) {
        return;
    }

    try {
        const copy = {
            title: `${p.title} (Cópia)`,
            category: p.category || "",
            description: p.description || "",
            projectUrl: p.projectUrl || "",
            imageUrl: p.imageUrl || "",
            published: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        };

        
const newProject = await addDoc(
    collection(db, "projects"),
    copy
);

await logActivity(
    "Projeto duplicado",
    copy.title,
    newProject.id
);

alert("Projeto duplicado com sucesso!");


        await load();

    } catch (error) {
        alert("Erro ao duplicar projeto: " + error.message);
    }
}

// Excluir projeto
async function remove(p) {
    if (!confirm(`Excluir "${p.title}"?`)) {
        return;
    }

    try {
   
await deleteDoc(doc(db, "projects", p.id));

await logActivity(
    "Projeto excluído",
    p.title,
    p.id
);

await load();


    } catch (e) {
        alert(e.message);
    }
}
