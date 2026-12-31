import React, { useEffect, useRef, useState } from 'react'
import './ChatBotApp.css'
import Picker from '@emoji-mart/react'
import data from '@emoji-mart/data'

const ChatBotApp = ({ onGoBack, chats, setChats, activeChat, setActiveChat, onNewChat }) => {
  // מצב מקומי של רכיב הצ׳אט: טיוטה, הודעות, חיווי הקלדה ורכיבי צד.
  const [inputValue, setInputValue] = useState('')
  const [messages, setMessages] = useState([])
  const [isTyping, setIsTyping] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [showChatList, setShowChatList] = useState(false)
  const chatEndRef = useRef(null)

  useEffect(() => {
    // בכל החלפת שיחה, טוענים את ההודעות ששייכות אליה.
    const activeChatObj = chats.find((chat) => chat.id === activeChat)
    setMessages(activeChatObj ? activeChatObj.messages : [])
  }, [activeChat, chats])

  useEffect(() => {
    if (activeChat) {
      const storedMessages = JSON.parse(localStorage.getItem(activeChat)) || []
      setMessages(storedMessages)
    }
  }, [activeChat])

  const handleEmojiSelect = (emoji) => {
    // הוספת האימוג׳י שנבחר לסוף הטקסט בשדה.
    setInputValue((prevInput) => prevInput + emoji.native)
  }

  const handleInputChange = (e) => {
    // סנכרון שדה הקלט עם state כדי ש־React ינהל אותו.
    setInputValue(e.target.value)
  }

  const sendMessage = async () => {
    // שולחים רק הודעה שאינה ריקה, שומרים אותה ומבקשים תשובה מה־AI.
    if (inputValue.trim() === '') return

    const newMessage = {
      type: 'prompt',
      text: inputValue,
      timestamp: new Date().toLocaleTimeString(),
    }

    if (!activeChat) {
      onNewChat(inputValue)
      setInputValue('')
    } else {
      const updatedMessages = [...messages, newMessage]
      setMessages(updatedMessages)
      localStorage.setItem(activeChat, JSON.stringify(updatedMessages))
      setInputValue('')

      const updatedChats = chats.map((chat) => {
        if (chat.id === activeChat) {
          return { ...chat, messages: updatedMessages }
        }
        return chat
      })
      setChats(updatedChats)
      localStorage.setItem('chats', JSON.stringify(updatedChats))
      setIsTyping(true)

      // מפתח API לא נשמר בקוד המקור. משתנה Vite עדיין גלוי בדפדפן;
      // לשימוש אמיתי יש להעביר את הבקשה לשרת ששומר את המפתח בסוד.
      const apiKey = import.meta.env.VITE_OPENAI_API_KEY
      if (!apiKey) {
        setIsTyping(false)
        setMessages(updatedMessages)
        window.alert('כדי לקבל תשובות AI צריך להגדיר שרת מאובטח עבור מפתח ה־API. ראו README.')
        return
      }

      let response
      try {
        response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: inputValue }],
          max_tokens: 500,
        }),
        })
      } catch (error) {
        setIsTyping(false)
        window.alert(`לא הצלחנו להתחבר ל־AI: ${error.message}`)
        return
      }

      try {
        const data = await response.json()
        if (!response.ok) throw new Error(data.error?.message || 'בקשת ה־AI נכשלה')
        const chatResponse = data.choices[0].message.content.trim()

        const newResponse = {
          type: 'response',
          text: chatResponse,
          timestamp: new Date().toLocaleTimeString(),
        }

        const updatedMessagesWithResponse = [...updatedMessages, newResponse]
        setMessages(updatedMessagesWithResponse)
        localStorage.setItem(activeChat, JSON.stringify(updatedMessagesWithResponse))

        const updatedChatsWithResponse = chats.map((chat) => {
          if (chat.id === activeChat) {
            return { ...chat, messages: updatedMessagesWithResponse }
          }
          return chat
        })
        setChats(updatedChatsWithResponse)
        localStorage.setItem('chats', JSON.stringify(updatedChatsWithResponse))
      } catch (error) {
        window.alert(`לא הצלחנו לקבל תשובה מה־AI: ${error.message}`)
      } finally {
        setIsTyping(false)
      }
    }
  }

  const handleKeyDown = (e) => {
    // Enter שולח הודעה בלי לגרום לשליחת טופס רגילה.
    if (e.key === 'Enter') {
      e.preventDefault()
      sendMessage()
    }
  }

  const handleSelectChat = (id) => {
    // החלפת המזהה הפעיל גורמת ל־useEffect לטעון שיחה אחרת.
    setActiveChat(id)
  }

  const handleDeleteChat = (id) => {
    // מחיקה מעדכנת גם את React state וגם את localStorage.
    const updatedChats = chats.filter((chat) => chat.id !== id)
    setChats(updatedChats)
    localStorage.setItem('chats', JSON.stringify(updatedChats))
    localStorage.removeItem(id)

    if (id === activeChat) {
      const newActiveChat = updatedChats.length > 0 ? updatedChats[0].id : null
      setActiveChat(newActiveChat)
    }
  }

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  return (
    <div className="chat-app" dir="rtl">
      <div className={`chat-list ${showChatList ? 'show' : ''}`}>
        <div className="chat-list-header">
          <h2>השיחות שלי</h2>
          <i className="bx bx-edit-alt new-chat" title="שיחה חדשה" onClick={() => onNewChat()}></i>
          <i className="bx bx-x-circle close-list" title="סגירת רשימה" onClick={() => setShowChatList(false)}></i>
        </div>
        {chats.map((chat) => (
          <div
            key={chat.id}
            className={`chat-list-item ${chat.id === activeChat ? 'active' : ''}`}
            onClick={() => handleSelectChat(chat.id)}
          >
            <h4>{chat.displayId}</h4>
            <i
              className="bx bx-x-circle"
              onClick={(e) => {
                e.stopPropagation()
                handleDeleteChat(chat.id)
              }}
            ></i>
          </div>
        ))}
      </div>
      <div className="chat-window">
        <div className="chat-title">
          <h3>שיחה עם בינה מלאכותית</h3>
          <i className="bx bx-menu" title="פתיחת רשימת שיחות" onClick={() => setShowChatList(true)}></i>
          <i className="bx bx-arrow-back arrow" title="חזרה להסבר" onClick={onGoBack}></i>
        </div>
        <div className="chat">
          {messages.map((msg, index) => (
            <div key={index} className={msg.type === 'prompt' ? 'prompt' : 'response'}>
              {msg.text} <span>{msg.timestamp}</span>
            </div>
          ))}
          {isTyping && <div className="typing">ה־AI מקליד...</div>}
          <div ref={chatEndRef}></div>
        </div>
        <form className="msg-form" onSubmit={(e) => e.preventDefault()}>
          <i
            className="fa-solid fa-face-smile emoji"
            onClick={() => setShowEmojiPicker((prev) => !prev)}
          ></i>
          {showEmojiPicker && (
            <div className="picker">
              <Picker data={data} onEmojiSelect={handleEmojiSelect} />
            </div>
          )}
          <input
            type="text"
            className="msg-input"
            placeholder="כתבו הודעה..."
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => setShowEmojiPicker(false)}
          />
          <i className="fa-solid fa-paper-plane" onClick={sendMessage}></i>
        </form>
      </div>
    </div>
  )
}

export default ChatBotApp
