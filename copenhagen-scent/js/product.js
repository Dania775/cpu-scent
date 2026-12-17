async function getProduct() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    const status = document.querySelector("#product-status");

    if (!id) {
        status.textContent = "Ingen parfume valgt.";
        return;
    }

    const { data: product, error } = await db
        .from("products")
        .select("*")
        .eq("id", id)
        .maybeSingle();

    if (error || !product) {
        console.error(error);
        status.textContent = "Parfumen kunne ikke findes.";
        return;
    }

    const { data } = db.storage
        .from("products")
        .getPublicUrl(product.image);

    document.querySelector("#product-image").src =
        data.publicUrl;

    document.querySelector("#product-image").alt =
        product.name;

    document.querySelector("#product-name").textContent =
        product.name;

    document.querySelector("#breadcrumb-name").textContent =
        product.name;

    document.querySelector("#product-price").textContent =
        product.price + " kr.";

    document.querySelector("#product-size").textContent =
        "Eau de Parfum · " + (product.size || "");

    document.querySelector("#product-inspired").textContent =
        product.inspired_by
            ? "Inspireret af " + product.inspired_by
            : "";

    document.querySelector("#product-description").textContent =
        product.description || "";

    document.querySelector("#top-notes").textContent =
        product.top_notes || "Ikke angivet";

    document.querySelector("#heart-notes").textContent =
        product.heart_notes || "Ikke angivet";

    document.querySelector("#base-notes").textContent =
        product.base_notes || "Ikke angivet";

    const categories = {
        women: "Til hende",
        men: "Til ham",
        unisex: "Unisex"
    };

    document.querySelector("#product-category").textContent =
        categories[product.category] || "";

    document.title =
        product.name + " | The Copenhagen Scent";

    document.querySelector("#single-view").hidden = false;

    status.hidden = true;
}

getProduct();
