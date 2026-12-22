// Horloge des appels : un fil séparé n'est pas ralenti quand la fenêtre est cachée.
setInterval(() => postMessage(1), 1000);
