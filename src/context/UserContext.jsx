import React, { createContext, useEffect, useRef, useState } from "react";
import run from "../gemini";


export const dataContext = createContext();

function UserContext({ children }) {
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [recognitionText, setRecognitionText] = useState(
    "Click mic to start...",
  );
  const [displayText, setDisplayText] = useState("");
  const [response, setResponse] = useState(false);

  const recognitionRef = useRef(null);
  const typingRef = useRef(null);

  useEffect(() => {
    window.speechSynthesis.cancel();

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setRecognitionText("Speech Recognition not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = "en-US";
    recognition.interimResults = false;

    recognition.onstart = () => {
      setListening(true);
      setResponse(false);
      setDisplayText("");
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setRecognitionText(transcript);
      setDisplayText(transcript);
      takeCommand(transcript.toLowerCase());
    };

    recognition.onerror = (e) => {
      console.error("Speech error:", e);
      setListening(false);
      setSpeaking(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
      window.speechSynthesis.cancel();
      if (typingRef.current) clearInterval(typingRef.current);
    };
  }, []);

  function typeText(text) {
    let index = 0;
    setDisplayText("");

    if (typingRef.current) {
      clearInterval(typingRef.current);
    }

    typingRef.current = setInterval(() => {
      setDisplayText((prev) => prev + text.charAt(index));
      index += 1;

      if (index >= text.length) {
        clearInterval(typingRef.current);
      }
    }, 25);
  }

  function speak(text, lang = "en-US") {
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;

    utterance.onstart = () => {
      setSpeaking(true);
      setResponse(true);
    };

    utterance.onend = () => {
      setSpeaking(false);
    };

    utterance.onerror = () => {
      setSpeaking(false);
    };

    window.speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    window.speechSynthesis.cancel();

    if (typingRef.current) {
      clearInterval(typingRef.current);
    }

    setSpeaking(false);
    setListening(false);
  }

  async function aiResponse(prompt) {
    try {
      const text = await run(prompt);

      const cleanText = text
        .replace(/\*\*/g, "")
        .replace(/\*/g, "")
        .replace(/google/gi, "Sanju Bhunia");

      typeText(cleanText);
      speak(cleanText);
    } catch (error) {
      console.error(error);
      setDisplayText("Error occurred");
      setSpeaking(false);
    }
  }

  function takeCommand(command) {
    if (command.includes("open youtube")) {
      window.open("https://www.youtube.com/", "_blank");
      setDisplayText("Opening YouTube");
      speak("Opening YouTube");
    } else if (command.includes("open google")) {
      window.open("https://www.google.com/", "_blank");
      setDisplayText("Opening Google");
      speak("Opening Google");
    } else if (command.includes("time")) {
      const time = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      setDisplayText(`The time is ${time}`);
      speak(`The time is ${time}`);
    } else {
      aiResponse(command);
    }
  }

  return (
    <dataContext.Provider
      value={{
        recognition: recognitionRef,
        listening,
        speaking,
        setSpeaking,
        recognitionText,
        displayText,
        response,
        setResponse,
        stopSpeaking,
      }}
    >
      {children}
    </dataContext.Provider>
  );
}

export default UserContext;
