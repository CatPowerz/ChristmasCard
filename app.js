import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import { getFirestore, collection, addDoc, onSnapshot, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDEtaGNj1ceD4Cyo8zYzKMQjmeIe-Y7h30",
  authDomain: "christmas-notes.firebaseapp.com",
  projectId: "christmas-notes",
  storageBucket: "christmas-notes.firebasestorage.app",
  messagingSenderId: "203434968322",
  appId: "1:203434968322:web:7c782460dc896ae1efee1b"
};


const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const notesRef = collection(db, "notes");

const board = document.getElementById("board");
const writePopup = document.getElementById("writePopup");
const readPopup = document.getElementById("readPopup");
const theForm = document.getElementById("theForm");
const sendBtn = document.getElementById("sendBtn");
const stampPreview = document.getElementById("stampPreview");
const stampBtns = document.querySelectorAll(".stamp-btn");


let selectedStamp = "1.png";
stampBtns.forEach((btn) => {
  btn.onclick = () => {
    stampBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    selectedStamp = btn.dataset.stamp;
    stampPreview.src = selectedStamp;
  };
});


document.getElementById("addBtn").onclick = () => {
  writePopup.classList.remove("hide");
};


document.getElementById("closeWrite").onclick = () => {
  writePopup.classList.add("hide");

};

document.getElementById("closeRead").onclick = () => {
  readPopup.classList.add("hide");
};


theForm.onsubmit = async (e) => {
  e.preventDefault();

  const who = document.getElementById("nameBox").value.trim();
  const txt = document.getElementById("msgBox").value.trim();

  if (who === "" || txt === "") return;

  sendBtn.disabled = true;
  sendBtn.innerText = "sending...";


  try {
    await addDoc(notesRef, {
      author: who,
      message: txt,
      stamp: selectedStamp,
      createdAt: serverTimestamp()
    });

    theForm.reset();
    selectedStamp = "1.png";
    stampPreview.src = "1.png";

    stampBtns.forEach((b) => b.classList.remove("active"));
    stampBtns[0].classList.add("active");

    writePopup.classList.add("hide");
  } catch (err) {
    console.log(err);
    alert("failed to save postcard");
  }

  sendBtn.disabled = false;
  sendBtn.innerText = "send postcard";
};


const q = query(notesRef, orderBy("createdAt", "desc"));

onSnapshot(q, (snap) => {
  board.innerHTML = "";


  snap.forEach((item) => {
    const data = item.data();
    if (!data.message) return;
    const stampFile = ["1.png", "2.png", "3.png"].includes(data.stamp) ? data.stamp : "1.png";

    const card = document.createElement("div");
    card.className = "postcard small-card";

    const p = document.createElement("p");
    p.className = "card-msg";
    p.innerText = data.message;

    const img = document.createElement("img");
    img.className = "card-stamp";
    img.src = stampFile;
    img.alt = "stamp";


    const whoDiv = document.createElement("div");
    whoDiv.className = "card-who";
    whoDiv.innerText = "From: " + data.author;

    card.appendChild(p);
    card.appendChild(img);
    card.appendChild(whoDiv);


    card.onclick = () => {
      document.getElementById("bigText").innerText = data.message;
      document.getElementById("bigStamp").src = stampFile;
      document.getElementById("bigName").innerText = "From: " + data.author;
      readPopup.classList.remove("hide");
    };

    board.appendChild(card);
  });
});
