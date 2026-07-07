let tugasList = JSON.parse(localStorage.getItem("tugasList")) || [];

let chart;
let calendar;


// ===============================
// INIT
// ===============================

window.onload = function () {

    initCalendar();

    if ('Notification' in window) {
        Notification.requestPermission();
    }


    render();
    updateChart();
    updateCalendar();


    setInterval(cekDeadline, 60000);

};



// ===============================
// SIMPAN DATA
// ===============================

function saveData(){

    localStorage.setItem(
        "tugasList",
        JSON.stringify(tugasList)
    );

}



// ===============================
// TAMBAH TUGAS
// ===============================

function tambahTugas() {


    let judul =
    document.getElementById('judul').value;


    let matkul =
    document.getElementById('matkul').value;


    let deadline =
    document.getElementById('deadline').value;



    if (!judul || !matkul || !deadline) {

        alert("Lengkapi data!");

        return;

    }



    if (tugasList.length >= 10) {

        alert("Maksimal 10 tugas");

        return;

    }



    tugasList.push({

        judul: judul,

        matkul: matkul,

        deadline: deadline,

        status: "belum",

        notified:false

    });



    saveData();


    render();

    updateChart();

    updateCalendar();



    // kosongkan input

    document.getElementById('judul').value="";

    document.getElementById('matkul').value="";

    document.getElementById('deadline').value="";


}



// ===============================
// TAMPIL DATA
// ===============================

function render() {


    let list =
    document.getElementById('list');


    list.innerHTML="";



    let done=0;

    let pending=0;

    let overdue=0;



    let now=new Date();



    tugasList.forEach((t,i)=>{


        let dl=new Date(t.deadline);


        let status=t.status;



        if(t.status!="selesai" && dl < now){

            status="overdue";

            overdue++;

        }

        else if(t.status=="selesai"){

            done++;

        }

        else{

            pending++;

        }



        list.innerHTML += `

        <tr>

        <td>${i+1}</td>

        <td>${t.judul}</td>

        <td>${t.matkul}</td>

        <td>${t.deadline}</td>

        <td>${status}</td>


        <td>

        <button onclick="selesai(${i})">
        ✔
        </button>


        <button onclick="hapus(${i})">
        ✖
        </button>


        <button onclick="sinkronKalender(${i})">
        📅
        </button>


        </td>


        </tr>

        `;


    });



    if(document.getElementById("totalTask"))
    document.getElementById("totalTask").innerText=tugasList.length;


    if(document.getElementById("doneTask"))
    document.getElementById("doneTask").innerText=done;


    if(document.getElementById("pendingTask"))
    document.getElementById("pendingTask").innerText=pending;


    if(document.getElementById("overdueTask"))
    document.getElementById("overdueTask").innerText=overdue;



}




// ===============================
// SELESAI
// ===============================

function selesai(i){


    tugasList[i].status="selesai";


    saveData();


    render();

    updateChart();

    updateCalendar();


}




// ===============================
// HAPUS
// ===============================

function hapus(i){


    tugasList.splice(i,1);


    saveData();


    render();

    updateChart();

    updateCalendar();


}




// ===============================
// GRAFIK PER MINGGU
// 7 HARI = 1 MINGGU
// ===============================

function updateChart(){


    let selesai =
    [0,0,0,0,0];


    let belum =
    [0,0,0,0,0];



    tugasList.forEach(t=>{


        let tanggal =
        new Date(t.deadline);



        let minggu =
        Math.ceil(tanggal.getDate()/7)-1;



        if(minggu<0)
        minggu=0;


        if(minggu>4)
        minggu=4;



        if(t.status=="selesai"){

            selesai[minggu]++;

        }

        else{

            belum[minggu]++;

        }


    });



    if(chart)
    chart.destroy();



    chart =
    new Chart(
    document.getElementById("chart"),
    {


        type:"bar",


        data:{


            labels:[

            "Minggu 1",
            "Minggu 2",
            "Minggu 3",
            "Minggu 4",
            "Minggu 5"

            ],


            datasets:[


            {

                label:"Selesai",

                data:selesai

            },


            {

                label:"Belum",

                data:belum

            }


            ]


        },



        options:{


            responsive:true,


            scales:{


                y:{


                    beginAtZero:true,


                    ticks:{


                        stepSize:1,

                        precision:0


                    }


                }


            }



        }



    });



}




// ===============================
// FULLCALENDAR
// ===============================

function initCalendar(){



calendar =
new FullCalendar.Calendar(

document.getElementById("calendar"),

{

initialView:"dayGridMonth",

height:500


}



);



calendar.render();


}


function updateCalendar(){


calendar.removeAllEvents();



tugasList.forEach((t,i)=>{


calendar.addEvent({


title:
`${t.judul} (${t.matkul})`,


start:t.deadline,


color:
t.status=="selesai"
?
"blue"
:
"red",



extendedProps:{
index:i
}



});



});



// klik kalender tugas
calendar.setOption(
"eventClick",
function(info){


let i =
info.event.extendedProps.index;



let t =
tugasList[i];



let tanggal =
t.deadline.replace(/-/g,"");



let mulai =
tanggal+"T080000";


let selesai =
tanggal+"T090000";



let url =

"https://calendar.google.com/calendar/render?action=TEMPLATE"

+

"&text="

+

encodeURIComponent(t.judul)



+

"&details="

+

encodeURIComponent(
"Mata Kuliah : "+t.matkul
)



+

"&dates="

+

mulai

+

"/"

+

selesai;



window.open(
url,
"_blank"
);



}

);


}


// ===============================
// NOTIFIKASI H-1
// ===============================

function cekDeadline(){



let now=new Date();



tugasList.forEach(t=>{


let dl=new Date(t.deadline);



let diff =
(dl-now)/
(1000*60*60*24);



if(
diff>0 &&
diff<=1 &&
!t.notified
){



if(Notification.permission=="granted"){


new Notification(
"⏰ Deadline Tugas",
{

body:
`${t.judul} (${t.matkul}) besok deadline`

}


);


}



t.notified=true;


saveData();



}



});


}





// ===============================
// SINKRON KALENDER HP
// ===============================

function sinkronKalender(i){



let t=tugasList[i];



let tanggal =
t.deadline.replace(/-/g,"");



let mulai =
tanggal+"T080000";


let selesai =
tanggal+"T090000";



let url =

"https://calendar.google.com/calendar/render?action=TEMPLATE"

+

"&text="

+

encodeURIComponent(t.judul)


+

"&details="

+

encodeURIComponent(
"Mata Kuliah : "+t.matkul
)


+

"&dates="

+

mulai

+

"/"

+

selesai;



window.open(url,"_blank");



}