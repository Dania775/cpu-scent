let allProducts = [];
let selectedCategory = "all";

const order = [
    "intense", "pp", "mrs", "gg",
    "blue", "disa", "img", "asl",
    "tlc", "barude", "edge", "duften"
];

const searchInput = document.querySelector(".shop-filters input");
const familyFilter = document.querySelector('select[aria-label="Duftfamilie"]');
const sizeFilter = document.querySelector('select[aria-label="Størrelse"]');
const sortFilter = document.querySelector(".sort-products");
const categoryButtons = document.querySelectorAll(".category-buttons a");

// Hent produkter fra Supabase

async function getProducts() {
    const { data, error } = await db
        .from("products")
        .select("*");

    if (error) {
        console.error(error);
        document.querySelector(".shop-filters p").textContent =
            "Produkterne kunne ikke hentes";
        return;
    }

    allProducts = data;

    createFilterOptions();
    filterProducts();
}

// Hent produktets duftfamilie

function getScentFamilies(product) {
    return (product.scent_family || "")
        .split(",")
        .map(family => family.trim().toLowerCase())
        .filter(Boolean);

}

// Opret filtermuligheder fra databasen

function createFilterOptions() {
    familyFilter.innerHTML = '<option value="">Duftfamilie</option>';
    sizeFilter.innerHTML = '<option value="">Størrelse</option>';

    const families = [...new Set(
        allProducts.flatMap(getScentFamilies)
    )].sort((a, b) => a.localeCompare(b, "da"));

    const sizes = [...new Set(
        allProducts.map(product => product.size).filter(Boolean)
    )];

    families.forEach(family => {
        const label = family.charAt(0).toUpperCase() + family.slice(1);

        familyFilter.add(new Option(label, family));
    });

    sizes.forEach(size => {
        sizeFilter.add(new Option(size, size));
    });

    familyFilter.disabled = families.length === 0;
}

// Filtrér produkterne

function filterProducts() {
    const search = searchInput.value.trim().toLowerCase();
    const selectedFamily = familyFilter.value;
    const selectedSize = sizeFilter.value;

    let filtered = allProducts.filter(product => {
        const matchesCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        const searchText = [
            product.name,
            product.inspired_by,
            product.description,
            product.scent_family,
            product.top_notes,
            product.heart_notes,
            product.base_notes
        ].filter(Boolean).join(" ").toLowerCase();

        const matchesSearch = searchText.includes(search);

        const matchesFamily =
            selectedFamily === "" ||
            getScentFamilies(product).includes(selectedFamily);

        const matchesSize =
            selectedSize === "" ||
            String(product.size) === selectedSize;

        return matchesCategory &&
            matchesSearch &&
            matchesFamily &&
            matchesSize;
    });

    // Sortering

    if (sortFilter.selectedIndex === 1) {
        filtered.sort((a, b) => a.price - b.price);
    } else if (sortFilter.selectedIndex === 2) {
        filtered.sort((a, b) => b.price - a.price);
    } else {
        filtered.sort((a, b) => {
            const aIndex = order.indexOf(a.id);
            const bIndex = order.indexOf(b.id);

            return (aIndex === -1 ? 999 : aIndex) -
                (bIndex === -1 ? 999 : bIndex);
        });
    }

    displayProducts(filtered);
}

// Vis produkterne på hjemmesiden

function displayProducts(products) {
    const categories = ["women", "men", "unisex"];

    categories.forEach(category => {
        const section = document.getElementById(category);
        const grid = section.querySelector(".shop-grid");

        const categoryProducts = products.filter(
            product => product.category === category
        );

        grid.innerHTML = "";

        section.hidden = categoryProducts.length === 0;

        section.querySelector(".category-heading span").textContent =
            categoryProducts.length + (categoryProducts.length === 1 ? " duft" : " dufte");

        categoryProducts.forEach(product => {
            const { data } = db.storage
                .from("products")
                .getPublicUrl(product.image);

            const card = document.createElement("article");
            card.classList.add("shop-card");

            card.innerHTML = `
                <div class="shop-image">
                    <a class="product-link">
                        <img>
                    </a>

                </div>

                <div class="product-title">
                    <h3></h3>
                    <strong></strong>
                </div>

                <p class="inspired-by"></p>
                <p class="product-size"></p>

                <button class="cart-button" type="button" disabled>
                    Læg i kurv
                </button>
            `;

            card.querySelector(".product-link").href =
                "product.html?id=" + encodeURIComponent(product.id);

            card.querySelector("img").src = data.publicUrl;
            card.querySelector("img").alt = product.name;

            card.querySelector("h3").textContent = product.name;

            card.querySelector("strong").textContent =
                product.price + " kr.";

            card.querySelector(".inspired-by").textContent =
                product.inspired_by
                    ? "Inspireret af " + product.inspired_by
                    : "";

            card.querySelector(".product-size").textContent =
                "Eau de Parfum · " + (product.size || "");

            grid.appendChild(card);
        });
    });

    document.querySelector(".shop-filters p").textContent =
        products.length === 0
            ? "Ingen parfumer fundet"
            : products.length + (products.length === 1 ? " parfume" : " parfumer");

}

// Kategoriknapper

categoryButtons.forEach(button => {
    button.addEventListener("click", event => {
        event.preventDefault();

        selectedCategory = button.getAttribute("href").replace("#", "");

        categoryButtons.forEach(btn => {
            btn.classList.remove("btn-primary");
            btn.classList.add("btn-secondary");
        });

        button.classList.remove("btn-secondary");
        button.classList.add("btn-primary");

        filterProducts();
    });

});

// Søgning og filtre

searchInput.addEventListener("input", filterProducts);
familyFilter.addEventListener("change", filterProducts);
sizeFilter.addEventListener("change", filterProducts);
sortFilter.addEventListener("change", filterProducts);

// Start

getProducts();
