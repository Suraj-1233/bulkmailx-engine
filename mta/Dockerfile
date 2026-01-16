FROM alpine:3.18

# Install Postfix and dependencies
RUN apk add --no-cache postfix rsyslog supervisor

# Configure Postfix
# myhostname will be set by docker container usage
# mynetworks = allow docker subnet (standard 172.16.0.0/12 for docker)
RUN postconf -e "inet_interfaces = all" \
    && postconf -e "maillog_file = /dev/stdout" \
    && postconf -e "mynetworks = 127.0.0.0/8 172.0.0.0/8 192.168.0.0/16 10.0.0.0/8" \
    && postconf -e "smtpd_relay_restrictions = permit_mynetworks, reject" \
    && postconf -e "smtpd_recipient_restrictions = permit_mynetworks, reject_unauth_destination"

# Expose SMTP port
EXPOSE 25

# Copy entrypoint script
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh

CMD ["/entrypoint.sh"]
