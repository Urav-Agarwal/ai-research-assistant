"use client";

import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";

export default function UploadBox() {
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState("");
  const [message, setMessage] = useState("");
  const [question, setQuestion] = useState("");
  const [loadingAnswer, setLoadingAnswer] = useState(false);

  const [messages, setMessages] = useState<
    { role: string; content: string }[]
  >([])  
  const [pdfText, setPdfText] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
  bottomRef.current?.scrollIntoView({
    behavior: "smooth",
  })
}, [summary, message, loading])

  const handleFileChange = async (
    
    event: React.ChangeEvent<HTMLInputElement>
  ) => {

    console.log("FUNCTION STARTED");

    const file = event.target.files?.[0];

    if (!file) return;

    setFileName(file.name);

    const formData = new FormData();
    formData.append("file", file);
    
    setLoading(true)

    try {
      const response = await fetch(
        "http://localhost:8000/upload-pdf",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();
      setSummary(data.summary)
      setPdfText(data.text_preview)
      setLoading(false)
      

      console.log(data);

      setMessage("PDF uploaded successfully");
    } catch (error) {
      console.error(error)

      if (error instanceof Error) {
        setMessage("Error: " + error.message)
      } else {
        setMessage("Something went wrong")
      }

      setLoading(false)
    }
  };

  const handleAskQuestion = async () => {

    if (!question.trim()) return

    if (loadingAnswer) return

    try {

        const userMessage = {
          role: "user",
          content: question,
        }

        setMessages((prev) => [...prev, userMessage])

        setLoadingAnswer(true)

        const response = await fetch("http://localhost:8000/ask-question", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },

            body: JSON.stringify({
              question,
              pdf_text: pdfText,
              messages: [
                ...messages,
                {
                  role: "user",
                  content: question,
                },
              ],
            }),
        })

        const data = await response.json()

        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.answer,
          },
        ])

        setQuestion("")

    } catch (error) {

        console.log(error)

    } finally {

        setLoadingAnswer(false)

    }
}

  return (
    <div className="mt-4 flex flex-col items-center">
      <div className="relative
                      overflow-hidden
                      w-full
                      max-w-5xl
                      mx-auto
                      mt-10
                      rounded-[32px]
                      border
                      border-white/10
                      bg-white/[0.03]
                      backdrop-blur-2xl
                      shadow-[0_0_60px_rgba(59,130,246,0.12)]
      ">
        {/* Internal Ambient Glow */}
          <div
            className="
              absolute
              inset-0
              opacity-40
              pointer-events-none
            "
          >

            <div
              className="
                absolute
                top-[-20%]
                left-[10%]
                w-[300px]
                h-[300px]
                bg-cyan-400/10
                rounded-full
                blur-[100px]
                animate-ambientFloat
              "
            />

            <div
              className="
                absolute
                bottom-[-10%]
                right-[5%]
                w-[260px]
                h-[260px]
                bg-purple-500/10
                rounded-full
                blur-[100px]
                animate-ambientFloatSlow
              "
            />

          </div>
        <div
          className="
            relative
            flex
            flex-col
            items-center
            justify-center
            gap-5
            rounded-3xl
            border
            border-white/10
            bg-white/5
            backdrop-blur-xl
            p-10
          "
        >

          {/* glow */}

          <div className="relative z-10 flex flex-col items-center">

            <div className="w-20 h-20 rounded-2xl bg-blue-600/20 flex items-center justify-center text-4xl border border-blue-500/20">
              📄
            </div>

            <h2 className="text-3xl font-bold mt-6">
              Upload Your PDF
            </h2>

            <p className="text-gray-400 text-center mt-3 max-w-xl leading-relaxed">
              Drag & drop your research paper or choose a PDF file to generate
              intelligent summaries, notes, and answers instantly.
            </p>


            <div className="relative flex justify-center translate-y-14 z-30">
            <div
              onClick={() =>
                (document.querySelector('input[type="file"]') as HTMLInputElement)?.click()
              }
              className="
              relative
              overflow-hidden
              px-8
              py-4
              rounded-2xl
              font-semibold
              text-lg
              cursor-pointer
              text-white
              hover:scale-105
              transition-all
              duration-300
              hover:-translate-y-1
              z-20
              backdrop-blur-xl
              border
              inset-0
              border-white/10
              bg-gradient-to-r
              from-cyan-400
              via-blue-500
              to-purple-500
              shadow-[0_0_30px_rgba(59,130,246,0.45)]
              hover:shadow-[0_0_50px_rgba(139,92,246,0.55)]
              "
            >

              <span className="relative z-20">
                Choose PDF
              </span>

              <div
                className="
                  absolute
    inset-0
    -translate-x-full
    animate-[shimmer_3s_infinite]
    bg-gradient-to-r
    from-transparent
    via-white/20
    to-transparent
    pointer-events-none
                "
              />

            </div>
            </div>

            <p className="mt-16 text-sm text-gray-400 text-center">
              Supports large academic PDFs
            </p>

            <input
            type="file"
            accept=".pdf"
            onChange={handleFileChange}
            className="hidden"
          />

          </div>

        </div>

      </div>

      {fileName && (
        <p className="mt-6 text-gray-300 text-lg">
          Selected File: {fileName}
        </p>
      )}

      {message && (
        <p className="mt-3 text-green-400 font-semibold text-lg">
          {message}
        </p>
      )}

      {loading && (
        <div className="mt-10 flex flex-col items-center">

          <div className="relative">

            <div className="w-20 h-20 rounded-full border-4 border-blue-500/20"></div>

            <div className="absolute inset-0 w-20 h-20 rounded-full border-4 border-blue-500 border-t-transparent animate-spin"></div>

          </div>

          <p className="mt-6 text-blue-400 text-xl font-semibold">
            Analyzing PDF...
          </p>

          <p className="text-gray-500 mt-2">
            Reading content and generating structured notes
          </p>

        </div>
      )}


      {summary && (
        <div className="mt-16
          w-full
          max-w-6xl
          rounded-3xl
          border
          border-white/10
          bg-white/5
          backdrop-blur-xl
          p-10
          shadow-2xl">
          <h2 className="text-3xl font-bold mb-4">AI Summary</h2>
          <ReactMarkdown
            components={{
              h1: ({children}) => (
                <h1 className="text-3xl font-bold mt-6 mb-4">
                  {children}
                </h1>
              ),

              h2: ({children}) => (
                <h2 className="text-2xl font-semibold mt-5 mb-3">
                  {children}
                </h2>
              ),

              h3: ({children}) => (
                <h3 className="text-xl font-semibold mt-4 mb-2">
                  {children}
                </h3>
              ),

              p: ({children}) => (
                <p className="mb-4 leading-8 text-[17px]">
                  {children}
                </p>
              ),

              li: ({children}) => (
                <li className="ml-6 list-disc mb-2">
                  {children}
                </li>
              ),

              strong: ({children}) => (
                <strong className="font-bold text-white">
                  {children}
                </strong>
              ),
            }}
          >
            {summary}
          </ReactMarkdown>
        </div>
      )}

      {summary && (
        <div className="mt-10 w-full max-w-2xl">

          <textarea
            value={question}
            disabled={loadingAnswer}
            onChange={(e) => setQuestion(e.target.value)}

            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !loadingAnswer
              ) {
                  e.preventDefault()
                  handleAskQuestion()
              }
            }}

            placeholder="Ask anything about the PDF..."

            rows={1}

            className="
              w-full
              resize-none
              overflow-hidden
              rounded-3xl
              border
              border-white/10
              bg-white/5
              backdrop-blur-xl
              p-6
              text-white
              outline-none
              focus:border-blue-500
              focus:ring-4
              focus:ring-blue-500/10
              min-h-16
              max-h-60
              text-lg
              disabled:opacity-50 
              disabled:cursor-not-allowed
            "

            style={{
              height: "auto",
            }}

            onInput={(e) => {
              e.currentTarget.style.height = "auto"
              e.currentTarget.style.height =
                e.currentTarget.scrollHeight + "px"
            }}
          />
          <button
            onClick={handleAskQuestion}
            disabled={loadingAnswer}
            className={`mt-5 px-8 py-4 rounded-2xl font-semibold text-lg transition duration-300 ${
              loadingAnswer
                ? "bg-gray-600 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-500 hover:scale-105 shadow-lg shadow-blue-500/20"
            }`}
          >
          {loadingAnswer ? "Generating Answer..." : "Ask AI"}
          </button>

          <div className="mt-8 space-y-6">

              {messages.map((msg, index) => (

                <div
                  key={index}
                  className={`
                    p-5
                    rounded-3xl
                    max-w-[85%]
                    whitespace-pre-wrap

                    ${
                      msg.role === "user"
                        ? "ml-auto bg-blue-600 text-white shadow-xl shadow-blue-500/20"
                        : "mr-auto border border-white/10 bg-white/5 backdrop-blur-xl"
                    }
                  `}
                >

                  <div className="font-bold mb-3 text-lg">
                    {msg.role === "user" ? "You" : "AI"}
                  </div>

                  <ReactMarkdown
                    components={{

                      h1: ({children}) => (
                        <h1 className="text-3xl font-bold mt-6 mb-4">
                          {children}
                        </h1>
                      ),

                      h2: ({children}) => (
                        <h2 className="text-2xl font-semibold mt-5 mb-3">
                          {children}
                        </h2>
                      ),

                      h3: ({children}) => (
                        <h3 className="text-xl font-semibold mt-4 mb-2">
                          {children}
                        </h3>
                      ),

                      p: ({children}) => (
                        <p className="mb-4 leading-8 text-[17px]">
                          {children}
                        </p>
                      ),

                      li: ({children}) => (
                        <li className="ml-6 list-disc mb-2">
                          {children}
                        </li>
                      ),

                      strong: ({children}) => (
                        <strong className="font-bold text-white">
                          {children}
                        </strong>
                      ),

                      code: ({children}) => (
                        <code className="bg-gray-800 px-1 py-0.5 rounded">
                          {children}
                        </code>
                      ),
                    }}
                  >
                    {msg.content}
                  </ReactMarkdown>

                </div>

              ))}

              {loadingAnswer && (

                <div className="mr-auto border border-gray-700 bg-black rounded-2xl p-5 max-w-[85%]">

                  <div className="font-bold mb-2">
                    AI
                  </div>

                  <div className="animate-pulse text-gray-400">
                    Thinking...
                  </div>

                </div>

              )}

          </div>

        </div>
      )}

    <div ref={bottomRef}></div>

    </div>
  );
}