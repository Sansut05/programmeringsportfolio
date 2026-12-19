// ======================================
// POKEMON DATA
// ======================================

let pokemonData = [];
let pokemonNames = [];
let pokemonTypes = [];

let selectedPokemon = {
    name1: null,
    name2: null
};

let selectedTypes = {};

// ======================================
// LOAD CSV FILE
// ======================================

Papa.parse("assets/final_pokemon.csv", {

    download: true,
    header: true,
    skipEmptyLines: true,

    complete: function(results) {

        pokemonData = results.data.filter(p => p.Name);

        pokemonNames = pokemonData.map(p => p.Name);

        pokemonTypes = [...new Set(
            pokemonData.flatMap(p => [
                p["Type 1"],
                p["Type 2"]
            ])
        )].filter(type => type && type.trim() !== "");

        console.log("Pokémon loaded:", pokemonData.length);
        console.log("Types loaded:", pokemonTypes);

    },

    error: function(error) {
        console.error("Could not load Pokémon CSV:", error);
    }

});

// ======================================
// GET POKEMON SPRITE
// ======================================

function getSpriteUrl(pokemon) {

    if (!pokemon || !pokemon.sprites) {
        return "";
    }

    let sprites = pokemon.sprites;

    // Convert CSV text into an object

    if (typeof sprites === "string") {

        try {
            sprites = JSON.parse(sprites);

        } catch (error) {

            // Fallback if the CSV uses single quotes

            try {
                sprites = JSON.parse(
                    sprites.replace(/'/g, '"')
                );

            } catch (secondError) {

                console.warn(
                    "Could not read sprites for:",
                    pokemon.Name
                );

                return "";
            }
        }
    }

    // Prefer animated sprite, otherwise use normal

    if (sprites && typeof sprites === "object") {
        return sprites.animated || sprites.normal || "";
    }

    return "";
}

// ======================================
// DISPLAY POKEMON SPRITE
// ======================================

function displayPokemonSprite(number, pokemon) {

    const image = document.getElementById(`sprite${number}`);
    const spriteUrl = getSpriteUrl(pokemon);

    if (spriteUrl) {

        image.src = spriteUrl;
        image.style.display = "block";

    } else {

        image.removeAttribute("src");
        image.style.display = "none";

    }
}

// ======================================
// AUTOFILL POKEMON DATA
// ======================================

function fillPokemonFields(number, pokemon) {

    document.getElementById(`hp${number}`).value =
        pokemon.HP || "";

    document.getElementById(`attack${number}`).value =
        pokemon.Attack || "";

    document.getElementById(`defense${number}`).value =
        pokemon.Defense || "";

    document.getElementById(`spatk${number}`).value =
        pokemon["Sp. Atk"] || "";

    document.getElementById(`spdef${number}`).value =
        pokemon["Sp. Def"] || "";

    document.getElementById(`speed${number}`).value =
        pokemon.Speed || "";

    const type1Id = `type1_${number}`;
    const type2Id = `type2_${number}`;

    const type1 = pokemon["Type 1"] || "";
    const type2 = pokemon["Type 2"] || "";

    document.getElementById(type1Id).value = type1;
    document.getElementById(type2Id).value = type2;

    selectedTypes[type1Id] = type1;
    selectedTypes[type2Id] = type2;

    displayPokemonSprite(number, pokemon);
}

// ======================================
// CLEAR POKEMON DATA
// ======================================

function clearPokemonFields(number) {

    const statIds = [
        `hp${number}`,
        `attack${number}`,
        `defense${number}`,
        `spatk${number}`,
        `spdef${number}`,
        `speed${number}`
    ];

    statIds.forEach(id => {
        document.getElementById(id).value = "";
    });

    const typeIds = [
        `type1_${number}`,
        `type2_${number}`
    ];

    typeIds.forEach(id => {

        document.getElementById(id).value = "";
        selectedTypes[id] = null;

    });

    const image = document.getElementById(`sprite${number}`);

    image.removeAttribute("src");
    image.style.display = "none";
}

// ======================================
// GENERAL AUTOCOMPLETE FUNCTION
// ======================================

function createList(inputId, listId, getData, onSelect, getImage = null) {

    const input = document.getElementById(inputId);
    const list = document.getElementById(listId);

    input.addEventListener("input", () => {

        const search = input.value.toLowerCase().trim();

        // Clear previous selection

        onSelect(null);

        list.innerHTML = "";

        if (search.length === 0) {
            return;
        }

        // Filter suggestions

        const filteredData = getData().filter(item =>
            item.toLowerCase().includes(search)
        );

        // Create suggestions

        filteredData.slice(0, 10).forEach(item => {

            const suggestion = document.createElement("div");

            // Add Pokémon image

            if (getImage) {

                const imageUrl = getImage(item);

                if (imageUrl) {

                    const image = document.createElement("img");

                    image.src = imageUrl;
                    image.alt = item;

                    suggestion.appendChild(image);

                }
            }

            // Add name

            const name = document.createElement("span");

            name.textContent = item;

            suggestion.appendChild(name);

            // Select suggestion

            suggestion.addEventListener("mousedown", event => {

                event.preventDefault();

                input.value = item;

                list.innerHTML = "";

                onSelect(item);

            });

            list.appendChild(suggestion);

        });

        // No matches

        if (filteredData.length === 0) {

            const feedback = document.createElement("div");

            feedback.textContent = "No suggestions found";

            list.appendChild(feedback);

        }

    });

}

// ======================================
// POKEMON NAME AUTOCOMPLETE
// ======================================

function createPokemonSearch(inputId, listId, number) {

    createList(

        inputId,
        listId,

        () => pokemonNames,

        selectedName => {

            if (selectedName) {

                const pokemon = pokemonData.find(p =>
                    p.Name === selectedName
                );

                selectedPokemon[inputId] = pokemon;

                fillPokemonFields(number, pokemon);

            } else {

                selectedPokemon[inputId] = null;

                clearPokemonFields(number);

            }

        },

        name => {

            const pokemon = pokemonData.find(p =>
                p.Name === name
            );

            return getSpriteUrl(pokemon);

        }

    );

}

// ======================================
// TYPE AUTOCOMPLETE
// ======================================

function createTypeSearch(inputId, listId) {

    createList(

        inputId,
        listId,

        () => pokemonTypes,

        selectedType => {

            selectedTypes[inputId] = selectedType;

        }

    );

}

// ======================================
// CREATE AUTOCOMPLETE FIELDS
// ======================================

// Pokemon names

createPokemonSearch("name1", "list1", 1);
createPokemonSearch("name2", "list2", 2);

// Pokemon 1 types

createTypeSearch("type1_1", "typeList1_1");
createTypeSearch("type2_1", "typeList2_1");

// Pokemon 2 types

createTypeSearch("type1_2", "typeList1_2");
createTypeSearch("type2_2", "typeList2_2");

// ======================================
// CLOSE SUGGESTIONS
// ======================================

document.addEventListener("click", event => {

    if (
        !event.target.closest(".name-field") &&
        !event.target.closest(".field")
    ) {

        document.querySelectorAll(".suggestions").forEach(list => {
            list.innerHTML = "";
        });

    }

});

// ======================================
// GET POKEMON INPUT
// ======================================

function getPokemonInput(number) {

    return {

        name: selectedPokemon[`name${number}`].Name,

        HP: Number(document.getElementById(`hp${number}`).value),

        Attack: Number(document.getElementById(`attack${number}`).value),

        Defense: Number(document.getElementById(`defense${number}`).value),

        "Sp. Atk": Number(document.getElementById(`spatk${number}`).value),

        "Sp. Def": Number(document.getElementById(`spdef${number}`).value),

        Speed: Number(document.getElementById(`speed${number}`).value),

        "Type 1": selectedTypes[`type1_${number}`],

        "Type 2": selectedTypes[`type2_${number}`] || ""

    };

}

// ======================================
// DUMMY PREDICTION
// ======================================

function predictBattle(pokemon1, pokemon2) {

    // Temporary dummy prediction.
    // The neural network will replace this function later.

    return "Charizard";

}

// ======================================
// CHANGE PAGE
// ======================================

function shiftPage(pageId) {

    document.querySelectorAll(".page").forEach(page => {
        page.classList.add("hidden");
    });

    document.querySelector(pageId).classList.remove("hidden");

}

// ======================================
// SHOW RESULT
// ======================================

function showResult(predictedPokemon) {

    document.getElementById("winnerName").textContent =
        predictedPokemon;

    const winner = pokemonData.find(p =>
        p.Name.toLowerCase() === predictedPokemon.toLowerCase()
    );

    const image = document.getElementById("winnerSprite");

    const spriteUrl = getSpriteUrl(winner);

    if (spriteUrl) {

        image.src = spriteUrl;
        image.style.display = "block";

    } else {

        image.removeAttribute("src");
        image.style.display = "none";

    }

    shiftPage("#page2");

}

// ======================================
// PREDICTION FORM
// ======================================

document.getElementById("predictionForm").addEventListener("submit", event => {

    event.preventDefault();

    // Check Pokémon names

    if (!selectedPokemon.name1 || !selectedPokemon.name2) {

        alert("Please select both Pokémon from the suggestions.");

        return;

    }

    // Check required Type 1 fields

    const requiredTypes = [
        "type1_1",
        "type1_2"
    ];

    for (const id of requiredTypes) {

        const input = document.getElementById(id);
        const selected = selectedTypes[id];

        if (!selected || input.value !== selected) {

            alert("Please select Type 1 from the suggestions.");

            input.focus();

            return;

        }

    }

    // Check optional Type 2 fields

    const optionalTypes = [
        "type2_1",
        "type2_2"
    ];

    for (const id of optionalTypes) {

        const input = document.getElementById(id);
        const selected = selectedTypes[id];

        if (
            input.value.trim() !== "" &&
            input.value !== selected
        ) {

            alert("Please select Type 2 from the suggestions, or leave it empty.");

            input.focus();

            return;

        }

    }

    // Collect input data

    const pokemon1 = getPokemonInput(1);
    const pokemon2 = getPokemonInput(2);

    console.log("Pokémon 1:", pokemon1);
    console.log("Pokémon 2:", pokemon2);

    // Temporary dummy prediction

    const winner = predictBattle(pokemon1, pokemon2);

    showResult(winner);

});

// ======================================
// NEW PREDICTION
// ======================================

document.getElementById("newPredictionButton").addEventListener("click", () => {

    // Reset form

    document.getElementById("predictionForm").reset();

    // Clear selected Pokémon

    selectedPokemon.name1 = null;
    selectedPokemon.name2 = null;

    // Clear selected types

    selectedTypes = {};

    // Clear suggestions

    document.querySelectorAll(".suggestions").forEach(list => {
        list.innerHTML = "";
    });

    // Clear result

    document.getElementById("winnerName").textContent = "";

    const winnerImage = document.getElementById("winnerSprite");

    winnerImage.removeAttribute("src");
    winnerImage.style.display = "none";

    // Clear Pokémon fields and images

    clearPokemonFields(1);
    clearPokemonFields(2);

    // Return to page 1

    shiftPage("#page1");

});


