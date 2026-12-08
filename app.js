// Jonathan Leung

// Constants
var DEFAULT_PORT = 80;
var DEFAULT_TEST_PORT = 8000;

var PORT = DEFAULT_PORT;
var TESTMODE = false;

if(process.argv.length > 2)
{
    if(process.argv[2] === "test")
    {
        PORT = DEFAULT_TEST_PORT;
        TESTMODE = true;
    }
}

// Allow overriding the port from the environment (PORT=3000 npm start)
if(process.env.PORT)
{
    var envPort = parseInt(process.env.PORT, 10);
    if(isNaN(envPort))
    {
        console.error('Invalid PORT value: %s', process.env.PORT);
        process.exit(1);
    }
    PORT = envPort;
}

// Modules
var express = require('express');
var app = express();

// Website Router
app.use('/', express.static(__dirname + '/website/'));

// Drop root privileges once we no longer need them.
// Requires root; the user/group must already exist on the system.
function dropPrivileges()
{
    var process_user = process.env.RUN_AS_USER || 'node';
    var process_group = process.env.RUN_AS_GROUP || 'node';

    if(TESTMODE)
    {
        return;
    }

    // Nothing to drop if we are not root (e.g. local dev machines, containers).
    if(typeof process.getuid !== 'function' || process.getuid() !== 0)
    {
        console.log("Not running as root, skipping privilege drop");
        return;
    }

    console.log("Dropping root privileges");

    try
    {
        process.setgid(process_group);
    }
    catch(err)
    {
        console.warn("Could not set group '%s': %s", process_group, err.message);
    }

    try
    {
        process.setuid(process_user);
    }
    catch(err)
    {
        console.warn("Could not set user '%s': %s", process_user, err.message);
        return;
    }

    console.log("New user: " + process_user);
    console.log("New uid:  " + process.getuid());
}

// Start Listening
var server = app.listen(PORT, function(){
    console.log('Listening on port %s', server.address().port);
    dropPrivileges();
});

server.on('error', function(err){
    if(err.code === 'EACCES')
    {
        console.error('Permission denied binding port %s.', PORT);
        console.error('Ports below 1024 require root. Try: PORT=8000 npm start');
    }
    else if(err.code === 'EADDRINUSE')
    {
        console.error('Port %s is already in use. Try: PORT=8000 npm start', PORT);
    }
    else
    {
        console.error('Server error: %s', err.message);
    }

    process.exit(1);
});

// Shut down cleanly so the port is released immediately on restart.
['SIGINT', 'SIGTERM'].forEach(function(signal){
    process.on(signal, function(){
        server.close(function(){
            process.exit(0);
        });
    });
});
