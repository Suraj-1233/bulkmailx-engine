#!/bin/sh

# Start rsyslog to capture logs
rsyslogd

# Start Postfix
# -c config_dir
postfix start-fg
