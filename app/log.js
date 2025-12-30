var context = require('./context');
var util = require('util');

var consoleBacklog = [];

// Isomorphic file save - only runs on server (no-op on client)
function saveToFile(content) {
	if (typeof window !== 'undefined') {
		// Client-side: no-op
		return;
	}
	try {
		var fs = require('fs');
		fs.appendFileSync('log.txt', content);
	} catch (e) {
		// Ignore if fs not available
	}
}

function log(...arguments) {
	console.log(...arguments);

	var timestamp = new Date().toISOString().replace(/(.*T)|Z/g, '');
	function format(arg) {
		return typeof arg === 'string' ? arg : util.inspect(arg);
	}

	var newLine = `${timestamp} ${arguments.map(format).join(' ')}`;

	// Append to log file (server only)
	saveToFile(newLine + '\n');

	if (context.console) {
		for (let line of consoleBacklog) {
			context.console.print(line);
		}
		consoleBacklog = [];
		context.console.print(newLine);
	} else {
		consoleBacklog.push(newLine)
	}
}

module.exports = log;
