async function getFeaturedProducts() {
    const container = document.querySelector("#featured-products");

    const { data: products, error } = await db
        .from("products")
        .select("*")
        .eq("featured", true)
        .order("name")
        .limit(4);

    if (error) {
        console.error(error);
        container.textContent = "Produkterne kunne ikke hentes.";
        return;
    }

    container.innerHTML = "";

    products.forEach(product => {
        const { data } = db.storage
            .from("products")
            .getPublicUrl(product.image);

        const card = document.createElement("a");

        card.classList.add("product-card");

        card.href = "product.html?id="
            + encodeURIComponent(product.id);

        card.innerHTML = `
            <img>
            <h3></h3>
            <p class="inspired-by"></p>
            <p class="product-size"></p>
            <p class="price"></p>
        `;

        card.querySelector("img").src = data.publicUrl;
        card.querySelector("img").alt = product.name;

        card.querySelector("h3").textContent = product.name;

        card.querySelector(".inspired-by").textContent =
            product.inspired_by
                ? "Inspireret af " + product.inspired_by
                : "";

        card.querySelector(".product-size").textContent =
            "Eau de Parfum · " + product.size;

        card.querySelector(".price").textContent =
            product.price + " kr.";

        container.appendChild(card);
    });

}

getFeaturedProducts();
