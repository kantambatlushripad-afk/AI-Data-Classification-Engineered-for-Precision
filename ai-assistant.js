/* ==========================================================================
   FLOATING AI ASSISTANT CHAT ENGINE
   Answers machine learning queries, dataset questions, algorithm selection,
   and metric explanations with typing animation & Web Speech synthesis.
   ========================================================================== */

const AI_KNOWLEDGE_BASE = [
  {
    keywords: ["supervised learning", "supervised", "what is classification"],
    response: "Supervised learning is an ML paradigm where algorithms learn from labeled training data. The model learns mapping functions between input features (X) and target outputs (Y) to accurately classify unseen instances."
  },
  {
    keywords: ["iris", "iris dataset"],
    response: "The Iris dataset contains 150 instances of Iris flowers across 3 species (Setosa, Versicolor, Virginica) with 4 features: Sepal Length, Sepal Width, Petal Length, and Petal Width. Algorithms like Random Forest and SVM achieve over 96% accuracy on it."
  },
  {
    keywords: ["f1", "f1 score", "f1-score"],
    response: "F1 Score is the harmonic mean of Precision and Recall: F1 = 2 * (Precision * Recall) / (Precision + Recall). It balances false positives and false negatives, making it ideal for imbalanced datasets."
  },
  {
    keywords: ["confusion matrix", "matrix"],
    response: "A Confusion Matrix is an N x N evaluation grid showing actual vs predicted classes. Diagonal cells represent correct predictions (True Positives / True Negatives), while off-diagonal cells highlight misclassifications."
  },
  {
    keywords: ["logistic regression", "logistic"],
    response: "Logistic Regression uses the sigmoid function σ(z) = 1 / (1 + e^-z) to map continuous linear inputs into probabilities between 0 and 1. It is fast, interpretable, and great as a baseline linear classifier."
  },
  {
    keywords: ["random forest", "forest", "tree"],
    response: "Random Forest is an ensemble learning method that constructs a multitude of decision trees during training and outputs the mode of the classes. It effectively prevents overfitting and handles non-linear data exceptionally well."
  },
  {
    keywords: ["svm", "support vector machine", "kernel"],
    response: "Support Vector Machines (SVM) find the optimal hyper-plane maximizing the margin between support vectors of different classes. Kernels like RBF transform non-linear data into higher dimensional space."
  },
  {
    keywords: ["precision", "recall"],
    response: "Precision measures how many selected items are relevant (TP / (TP + FP)). Recall measures how many relevant items are selected (TP / (TP + FN)). Precision targets low false alarms; Recall targets low missed detections."
  }
];

class AIAssistant {
  constructor() {
    this.chatWindow = document.getElementById('ai-chat-window');
    this.messagesContainer = document.getElementById('chat-messages');
    this.inputField = document.getElementById('chat-input');
    this.voiceEnabled = false;
    this.init();
  }

  init() {
    const fab = document.getElementById('ai-fab');
    if (fab) {
      fab.addEventListener('click', () => this.toggleChat());
    }

    const closeBtn = document.getElementById('close-chat-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.toggleChat(false));
    }

    const sendBtn = document.getElementById('send-chat-btn');
    if (sendBtn) {
      sendBtn.addEventListener('click', () => this.handleUserSend());
    }

    if (this.inputField) {
      this.inputField.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') this.handleUserSend();
      });
    }

    // Voice toggle
    const voiceBtn = document.getElementById('voice-toggle-btn');
    if (voiceBtn) {
      voiceBtn.addEventListener('click', () => {
        this.voiceEnabled = !this.voiceEnabled;
        voiceBtn.style.color = this.voiceEnabled ? '#10b981' : '#64748b';
        if (window.soundEngine) window.soundEngine.playClick();
      });
    }
  }

  toggleChat(show) {
    if (!this.chatWindow) return;
    if (show === undefined) {
      this.chatWindow.classList.toggle('active');
    } else if (show) {
      this.chatWindow.classList.add('active');
    } else {
      this.chatWindow.classList.remove('active');
    }
    if (window.soundEngine) window.soundEngine.playClick();
  }

  addMessage(text, sender = 'user') {
    if (!this.messagesContainer) return;
    const msgDiv = document.createElement('div');
    msgDiv.className = `message-bubble ${sender}`;
    msgDiv.innerText = text;
    this.messagesContainer.appendChild(msgDiv);
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  }

  async typeMessage(text) {
    if (!this.messagesContainer) return;
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message-bubble assistant';
    this.messagesContainer.appendChild(msgDiv);

    let idx = 0;
    while (idx < text.length) {
      msgDiv.innerText += text.charAt(idx);
      idx++;
      this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
      await new Promise(r => setTimeout(r, 15));
    }

    // Text to Speech
    if (this.voiceEnabled && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      speechSynthesis.speak(utterance);
    }
  }

  handleUserSend() {
    if (!this.inputField) return;
    const query = this.inputField.value.trim();
    if (!query) return;

    this.addMessage(query, 'user');
    this.inputField.value = '';

    if (window.soundEngine) window.soundEngine.playClick();

    // Match query against knowledge base
    const lowerQuery = query.toLowerCase();
    let responseText = "I'm your AI Classification Assistant! You can ask me about Supervised Learning, Logistic Regression, Random Forest, SVM, F1-Score, Confusion Matrix, or how to preprocess datasets.";

    for (let item of AI_KNOWLEDGE_BASE) {
      if (item.keywords.some(kw => lowerQuery.includes(kw))) {
        responseText = item.response;
        break;
      }
    }

    setTimeout(() => {
      this.typeMessage(responseText);
    }, 400);
  }

  sendPrompt(promptText) {
    this.toggleChat(true);
    this.inputField.value = promptText;
    this.handleUserSend();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.aiAssistant = new AIAssistant();
});
