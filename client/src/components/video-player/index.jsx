import { useEffect, useRef, useState } from "react";
import ReactPlayer from "react-player"
import { Slider } from "../ui/slider";
import { Button } from "../ui/button";
import { Maximize, Minimize, Pause, Play, RotateCcw, RotateCw, Volume1, Volume2, VolumeX } from "lucide-react";

function VideoPlayer({width = "100%" , height = "100%" ,url,onProgressUpdate,progressData}){

    const [playing,setPlaying] = useState(false);
    const [volume,setVolume] = useState(0.5);
    const [muted,setMuted] = useState(false);
    const [played,setPlayed] = useState(0);
    const [seeking, setSeeking] = useState(false);
    const [isFullScreen,setIsFullScreen] =  useState(false);
    const [showControls,setShowControls] = useState(false);

    const playerRef = useRef(null);
    const controlsTimeoutRef = useRef(null);
    const playerContainerRef = useRef(null);
    
    function handlePlayAndPause(){
        setPlaying(!playing);
    }

    function handleProgress(e){
        if(!seeking){
            const current = e.target.currentTime;
            const duration = e.target.duration;
            setPlayed(current / duration);
        }
    }

    function handleRewind(){
        const video = playerRef?.current;
        video.currentTime = video.currentTime - 5;
    }

    function handleForward(){
        const video = playerRef?.current;
        video.currentTime = video.currentTime + 5;
    }

    function handleSeekChange(newValue){
        setSeeking(true);
        setPlayed(newValue[0])
    }

    function handleSeekMouseUp(){
        setSeeking(false)
        const video = playerRef?.current;
        video.currentTime = Math.floor(played * video.duration);
    }

    function handleToggleMute(){
        setMuted(!muted);
    }


    function handleVolumeChange(newValue){
        setVolume(newValue[0])
    }

    // function handleMouseLeave(){
    //     setShowControls(true);
    //     clearTimeout(controlsTimeoutRef.current);
    //     controlsTimeoutRef.current = setInterval(()=>setShowControls(false) , 3000);
    // }


    function handleFullScreen(){
        if(!isFullScreen){
            if(playerContainerRef?.current.requestFullscreen){
                playerContainerRef?.current?.requestFullscreen();
            }
        }
        else{
            if(document.exitFullscreen){
                document.exitFullscreen();
            }
        }
    }

    function pad(str){
        return ("0"+str).slice(-2);
    }

    function formatTime(seconds){
        const date = new Date(seconds * 1000);
        const hh = date.getUTCHours();
        const mm = date.getUTCMinutes();
        const ss = date.getUTCSeconds();        

        if(hh){
            return `${pad(hh)}:${pad(mm)}:${ss}`
        }
        return `${pad(mm)}:${pad(ss)}`
    }

    useEffect(()=>{
        const handleFullScreenChange = () =>{
            setIsFullScreen(document.fullscreenElement)
        }
        document.addEventListener("fullscreenchange",handleFullScreenChange);

        return ()=>{
            document.removeEventListener("fullscreenchange",handleFullScreenChange)
        }
    },[setIsFullScreen]);

    useEffect(()=>{
        if(played === 1){
            onProgressUpdate({
                ...progressData,
                progressValue : played
            })
        }
    },[played]);

    return (
        <div ref={playerContainerRef} className={`relative bg-gray-900 rounded-lg overflow-hidden 
        shadow-2xl transition-all duration-300 ease-in-out ${isFullScreen ? "w-screen h-screen" : ""}`}
        style={{
            width: isFullScreen ? "100vw" : width,
            height: isFullScreen ? "100vh" : height
        }}
        onMouseOver={()=>setShowControls(true)}
        onMouseLeave={()=>setShowControls(false)}
        >
            <ReactPlayer 
            className="absolute top-0 left-0"
            ref={playerRef}
            width="100%"
            height="100%"
            src = {url}
            playing = {playing}
            volume={volume}
            muted = {muted}
            onTimeUpdate={handleProgress}
            loop={false}
            />
            {
                showControls && 
                <div
                className={`absolute bottom-0 left-0 right-0 bg-gray-800/50 p-4 transition-opacity duration-300
                    ${showControls ? "" : "opacity-0"}`}
                >
                    <Slider 
                    value={[played * 100]} 
                    max = {100}
                    step = {0.1}
                    onValueChange = {(value)=>{handleSeekChange([value[0]/100])}}
                    onValueCommit = {handleSeekMouseUp}
                    className="w-full mb-4 cursor-pointer"
                    />
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                            <Button variant="ghost" size = "icon" onClick = {handlePlayAndPause}
                            className="text-white hover:text-white hover:bg-gray-700"
                            >
                                {
                                    playing ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />
                                }
                            </Button>
                            <Button 
                            onClick = {handleRewind}
                            variant="ghost" size = "icon"
                            className="text-white hover:text-white hover:bg-gray-700"
                            >
                                <RotateCcw className="h-6 w-6" />
                            </Button>
                            <Button 
                            onClick = {handleForward}
                            variant="ghost" size = "icon"
                            className="text-white hover:text-white hover:bg-gray-700"
                            >
                                <RotateCw className="h-6 w-6" />
                            </Button>
                            <Button 
                            onClick = {handleToggleMute}
                            variant="ghost" size = "icon"
                            className="text-white hover:text-white hover:bg-gray-700"
                            >
                                {
                                    muted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6"/>
                                }
                            </Button>
                            <Slider
                            value={[volume * 100]}
                            max={100}
                            step = {1}
                            className="w-24 cursor-pointer"
                            onValueChange = {(value) =>{
                                handleVolumeChange([value[0]/100])
                            } }
                            />
                        </div>
                        <div className="flex items-center space-x-1">
                            <div className="text-white text-sm">
                                {formatTime(Math.floor(played * Math.floor((playerRef?.current?.duration)) || 0))}/
                                {""}{formatTime(Math.floor(playerRef?.current?.duration) || 0)}
                            </div>
                            <Button
                            onClick = {handleFullScreen}
                            variant="ghost" size = "icon"
                            className="text-white hover:text-white hover:bg-gray-700"
                            >
                                {isFullScreen ? (
                                    <Minimize className="h-6 w-6" />
                                ) : (
                                    <Maximize className="h-6 w-6" />
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            }
        </div>
    )
}

export default VideoPlayer;