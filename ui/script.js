const ws = new WebSocket("ws://192.168.195.168:8000");

let username = localStorage.getItem("username") || "";

const loginBox = document.getElementById("login-box");
const chatArea = document.getElementById("chat-area");
const msgInput = document.getElementById("msg");

if (username) {
  loginBox.style.display = "none";
  chatArea.classList.remove("hidden");
}

document.getElementById("login-form").addEventListener("submit", (e) => {
  e.preventDefault();

  username = document.getElementById("username").value;

  localStorage.setItem("username", username);

  loginBox.style.display = "none";
  chatArea.classList.remove("hidden");
});

// WEBSOCKET RECEIVE

ws.onmessage = (event) => {
  const data = event.data.split("|");

  if (data[0] === "GAME") {
    handleGameMessage(data);
  } else {
    addMessage(event.data);
  }
};

// CHAT SEND

msgInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    ws.send(`${username}|${msgInput.value}`);

    msgInput.value = "";
  }
});

function addMessage(data) {
  const [sender, text, time] = data.split("|");

  const li = document.createElement("li");

  li.textContent = `${sender}: ${text} (${time})`;

  document.getElementById("messages").appendChild(li);
}

// TIC TAC TOE

const squares = document.getElementsByClassName("square");

const players = ["X", "O"];

let currentPlayer = "X";

const winning = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

for (let i = 0; i < squares.length; i++) {
  squares[i].addEventListener("click", () => {
    if (squares[i].textContent !== "") return;

    ws.send(`GAME|move|${i}|${currentPlayer}`);
  });
}

function handleGameMessage(data) {
  if (data[1] === "move") {
    const index = parseInt(data[2]);
    const player = data[3];

    squares[index].textContent = player;

    if (checkWin(player)) {
      alert(player + " wins!");
      return;
    }

    if (checkTie()) {
      alert("Tie");
      return;
    }

    currentPlayer = player === "X" ? "O" : "X";
  }

  if (data[1] === "restart") {
    restartBtn(false);
  }
}

function checkWin(player) {
  for (let combo of winning) {
    const [a, b, c] = combo;

    if (
      squares[a].textContent === player &&
      squares[b].textContent === player &&
      squares[c].textContent === player
    ) {
      return true;
    }
  }

  return false;
}

function checkTie() {
  for (let sq of squares) {
    if (sq.textContent === "") {
      return false;
    }
  }

  return true;
}

function restartBtn(send = true) {
  for (let sq of squares) {
    sq.textContent = "";
  }

  currentPlayer = "X";

  if (send) {
    ws.send("GAME|restart");
  }
}
