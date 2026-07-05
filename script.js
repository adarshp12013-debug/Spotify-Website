/*
Name: Adarsh Patel
Date: 26 May, 2025
Time: 2:19 P.M.
Description: Practice
Long Description: Creating Clone of Spotify Website
*/

let songs;
let currFolder;
let currentSong = new Audio();
let play = document.querySelector("#playSong");
let previous = document.querySelector("#prevSong");
let next = document.querySelector("#nextSong");

function secondsConvertor(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }

    let minutes = Math.floor(seconds / 60);
    let remainingSeconds = Math.floor(seconds % 60);

    let formattedMinutes = String(minutes).padStart(2, '0');
    let formattedSeconds = String(remainingSeconds).padStart(2, '0');

    return `${formattedMinutes}:${formattedSeconds}`;
}

function playMusic(track, pause = false) {
    currentSong.src = `${track}`;

    if (!pause) {
        currentSong.play();
        play.src = "assets/img/pause.svg";
    }

    let formattedTrack = track.substring(track.lastIndexOf("/") + 1);

    document.querySelector(".info").innerHTML = decodeURI(formattedTrack);
    document.querySelector(".duration").innerHTML = "00:00 / 00:00";
}

async function getSongs(folder) {
    currFolder = folder;
    let a = await fetch(folder.endsWith("/") ? folder : `${folder}/`);
    let response = await a.text();

    let div = document.createElement("div");
    div.innerHTML = response;

    let as = div.getElementsByTagName("a");
    songs = [];
    for (let index = 0; index < as.length; index++) {
        const element = as[index];
        if (element.href.endsWith(".mp3")) {
            songs.push(element.href);
        }
    }

    let songsUL = document.querySelector(".songs-list").getElementsByTagName("ul")[0];
    songsUL.innerHTML = "";
    for (const song of songs) {
        songsUL.innerHTML = songsUL.innerHTML + `
                            <li>
                                <img class="invert" src="assets/img/music.svg" alt="Play Now">
                                <div class="song-info">
                                    <div class="song-name">${decodeURIComponent(song.split("/").pop())}</div>
                                    <div class="artist">Adarsh Patel</div>
                                </div>
                                <div class="playnow">
                                    <span><img class="invert" src="assets/img/play.svg" alt="Play Now"></span>
                                </div>
                            </li>`;
    }

    Array.from(document.querySelector(".songs-list").getElementsByTagName("li")).forEach((e) => {
        e.addEventListener("click", () => {
            let songName = e.querySelector(".song-info").firstElementChild.innerHTML.trim();
            let songUrl = `${currFolder}/${encodeURIComponent(songName)}`;
            playMusic(songUrl);
        });
    });

    return songs;
}

async function displayAlbums() {
    let a = await fetch(`songs/`);
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML = response;

    let anchors = div.getElementsByTagName("a");
    let array = Array.from(anchors)
    for (let index = 0; index < array.length; index++) {
        const e = array[index];

        if (e.href.includes("/songs/") && !e.href.includes(".htaccess")) {
            let folder = e.href.split("/").filter(Boolean).pop();
            let a = await fetch(`songs/${folder}/info.json`);
            let response = await a.json();

            document.querySelector(".cardContainer").innerHTML = document.querySelector(".cardContainer").innerHTML + `
                    <div data-folder="${folder}" class="card">
                        <div class="play">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path d="M5 20V4L19 12L5 20Z" stroke="#141B34" stroke-width="1.5" fill="#000"
                                    stroke-linejoin="round" />
                            </svg>
                        </div>
                        <img src="songs/${folder}/cover.jpg" alt="Card1">
                        <h4>${response.title}</h4>
                        <p>${response.description}</p>
                    </div>`;
        }
    }

    Array.from(document.getElementsByClassName("card")).forEach((e) => {
        e.addEventListener("click", async (item) => {
            songs = await getSongs(`songs/${item.currentTarget.dataset.folder}`);
            playMusic(songs[0]);
        });
    });
}

async function main() {
    await getSongs(`songs/copyright_songs/`);
    playMusic(songs[0], true);

    displayAlbums();

    play.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play();
            play.src = "assets/img/pause.svg"
        }
        else {
            currentSong.pause();
            play.src = "assets/img/play.svg";
        }
    });

    currentSong.addEventListener("timeupdate", () => {
        document.querySelector(".duration").innerHTML = `${secondsConvertor(currentSong.currentTime)} / ${secondsConvertor(currentSong.duration)}`;
        document.querySelector(".circle").style.left = `${(currentSong.currentTime / currentSong.duration) * 100}%`;
    });

    document.querySelector(".seekbar").addEventListener("click", (e) => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = `${percent}%`;
        currentSong.currentTime = (currentSong.duration * percent) / 100;
    });

    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0";
        document.querySelector(".left").style.width = "95vw";
    });

    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-100%";
    });

    previous.addEventListener("click", () => {
        let currentFilename = currentSong.src.split("/").pop();
        let index = songs.findIndex(song => song.endsWith(currentFilename));

        if (index > 0) {
            currentSong.pause();
            playMusic(songs[index - 1]);
        }
    });

    next.addEventListener("click", () => {
        let currentFilename = currentSong.src.split("/").pop();
        let index = songs.findIndex(song => song.endsWith(currentFilename));

        if (index !== -1 && (index + 1 < songs.length)) {
            currentSong.pause();
            playMusic(songs[index + 1]);
        }
    });

    document.querySelector(".range").addEventListener("change", (e) => {
        currentSong.volume = parseInt(e.target.value) / 100
    });

    document.querySelector(".volume>img").addEventListener("click", (e) => {
        if (e.target.src.endsWith("assets/img/volume.svg")) {
            e.target.src = "assets/img/mute.svg";
            currentSong.volume = 0;
        } else {
            e.target.src = "assets/img/volume.svg";
            currentSong.volume = .10;
        }
    });
}

main();