import React, { useContext } from "react";
import "./App.css";
import sb from "./assets/img1.png";
import { CiMicrophoneOn } from "react-icons/ci";
import { dataContext } from "./context/UserContext.jsx";
import speakGif from "./assets/speak.gif";
import AIImage from "./assets/aiVoice.gif";

function App() {
  const {
    recognition,
    listening,
    speaking,
    setSpeaking,
    displayText,
    response,
    setResponse,
    stopSpeaking,
  } = useContext(dataContext);

  const startListening = () => {
    const recognitionInstance = recognition?.current;

    if (!recognitionInstance) {
      alert("Speech recognition not ready...");
      return;
    }

    try {
      recognitionInstance.stop();
      recognitionInstance.start();
      setSpeaking(false);
      setResponse(false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="main">
      <img src={sb} alt="AI Assistant" id="sriparna" />

      <span className="span">
        Hello, I'm Sriparna. How can I help you today?
      </span>

      {!listening && !response && !speaking ? (
        <button onClick={startListening}>
          Click here <CiMicrophoneOn />
        </button>
      ) : (
        <div className="response">
          {listening && <img src={speakGif} alt="listening" id="speaking" />}
          {response && <img src={AIImage} alt="ai" id="aigif" />}

          {speaking && (
            <div className="wave">
              <span></span>
              <span></span>
              <span></span>
              <span></span>
              <span></span>
            </div>
          )}

          <p className="response-text">{displayText}</p>

          {(speaking || listening) && (
            <button className="stop-btn" onClick={stopSpeaking}>
              Stop
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
