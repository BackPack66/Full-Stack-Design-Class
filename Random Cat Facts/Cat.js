
const fact = document.getElementById("fact");
const button = document.getElementById("factButton");
const status = document.getElementById("status");

// Get a random cat fact
function getCatFact() {
  fact.textContent = "Loading a cat fact...";
  status.textContent = "Please wait...";
  button.disabled = true;

  fetch("https://catfact.ninja/fact")
    .then(function(response) {
      if (!response.ok) {
        throw new Error("Could not get a cat fact.");
      }

      return response.json();
    })
    .then(function(data) {
      fact.textContent = data.fact;
      status.textContent = "";
    })
    .catch(function(error) {
      fact.textContent = "Sorry! We couldn't load a cat fact.";
      status.textContent = "Please try again.";
      console.error(error);
    })
    .finally(function() {
      button.disabled = false;
    });
}

// Get a fact when the button is clicked
button.addEventListener("click", getCatFact);