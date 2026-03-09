// firebase 設定 
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { 
  getFirestore, collection, addDoc, getDocs,
  deleteDoc, doc, query, where, setDoc,orderBy,
  updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyAnVC2AYzFl3rCBp0f-i4GBuOHtsvYeFCw",
    authDomain: "schedule-test3.firebaseapp.com",
    projectId: "schedule-test3",
    storageBucket: "schedule-test3.firebasestorage.app",
    messagingSenderId: "740461497434",
    appId: "1:740461497434:web:7f88351f0cce722f4a9c63"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);


// 日曆
let calendar;

document.addEventListener("DOMContentLoaded", function () {

    const calendarEl = document.getElementById("calendar");

    calendar = new FullCalendar.Calendar(calendarEl, {
        initialView: "dayGridMonth",
        headerToolbar: {
            left: "prev,next",
            center: "title",
            right: "today"
        }
    });

    calendar.render();
});

// ======================
// Loading 控制
// ======================
let isLoading = false;

function showLoading(){
    document.getElementById("loadingOverlay").style.display = "flex";
}

function hideLoading(){
    document.getElementById("loadingOverlay").style.display = "none";
}

async function runWithLoading(task){

    if(isLoading) return;

    try{

        isLoading = true;
        showLoading();

        return await task();

    }finally{

        hideLoading();
        isLoading = false;

    }

}



// 因為日曆不包含最後一天 所以要加一天
function addOneDay(dateStr){
    const d = new Date(dateStr);
    d.setDate(d.getDate()+1);
    return d.toISOString().split("T")[0];
}


// ======================
// 讀取事件
// ======================
async function loadEvents(){

    const container = document.querySelector(".schedule_container");

    // 清空舊資料
    container.querySelectorAll(".schedule_item:not(:first-child)").forEach(el => el.remove());

    // 清空日曆
    if(calendar){
        calendar.removeAllEvents();
    }

    const querySnapshot = await runWithLoading(async ()=>{

        /*
        const q = query(
            collection(db, "events"),
            orderBy("createdAt")
        );
        */
        const q = query(
            collection(db, "completedEvents"),
            orderBy("startDate")
        );

        return await getDocs(q);

    });

    querySnapshot.forEach((docSnap) => {

        const data = docSnap.data();

        const item = document.createElement("div");
        item.classList.add("schedule_item");
        item.dataset.id = docSnap.id;

        const startDiv = document.createElement("div");
        startDiv.classList.add("schedule_item_startData");
        startDiv.textContent = data.startDate;

        const endDiv = document.createElement("div");
        endDiv.classList.add("schedule_item_endData");
        endDiv.textContent = data.endDate;

        const eventDiv = document.createElement("div");
        eventDiv.classList.add("schedule_item_event");
        eventDiv.textContent = data.content;



        // 刪除按鈕
        const deleteDiv = document.createElement("div");
        deleteDiv.classList.add("schedule_item_delete_button");
        deleteDiv.textContent = "✕";



        // 放入日曆
        if(calendar){
            calendar.addEvent({
                title: data.content,
                start: data.startDate,
                end: addOneDay(data.endDate)
            });
        }


        // ======================
        // 事件刪除
        // ======================
        deleteDiv.addEventListener("click", async (e) => {
            e.stopPropagation();
            if(!confirm("確定刪除此工作？")) return;

            await runWithLoading(async () => {
                await deleteDoc(doc(db,"completedEvents",item.dataset.id));
            });

            //item.remove();
            await loadEvents();
        });

        item.appendChild(startDiv);
        item.appendChild(endDiv);
        item.appendChild(eventDiv);
        item.appendChild(deleteDiv);
        
        container.appendChild(item);

    });

}

// ======================
// 初始化
// ======================

async function init(){
    await loadEvents();
}

init();