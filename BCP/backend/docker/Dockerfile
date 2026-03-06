# Stage 1: Build custom JRE using jlink 
FROM eclipse-temurin:21-jdk-alpine AS jre-builder

RUN jlink --output /jre --verbose --strip-debug --compress=2 --no-header-files --no-man-pages \
    --add-modules java.base,java.sql,java.naming,java.desktop,java.management,java.security.jgss,java.instrument,jdk.net,jdk.unsupported,java.xml,java.scripting,java.net.http,java.logging,java.prefs,java.rmi,java.security.sasl,java.xml.crypto,jdk.crypto.ec,jdk.crypto.cryptoki,jdk.localedata,jdk.zipfs,java.transaction.xa,java.compiler,jdk.management,jdk.management.agent,jdk.httpserver,java.se \
    && apk add --no-cache binutils \
    && strip -p --strip-unneeded /jre/lib/server/libjvm.so

# Stage 2: Final runtime image  
FROM alpine:3.19.1

# Environment Variables 
ENV BNT_CLOUD_PORTAL_HOME=/opt/bnt-cloud-portal
ENV JAVA_HOME=/usr/lib/jvm/jre
ENV PATH=${JAVA_HOME}/bin:${PATH}

# Install tools 
RUN apk update && apk add --no-cache bash dos2unix unzip curl \
    && mkdir -p ${BNT_CLOUD_PORTAL_HOME} ${JAVA_HOME}

# Create non-root user 
RUN adduser -S -G root -u 1001 -s /bin/bash bntsoft

# Copy custom JRE 
COPY --from=jre-builder --chown=bntsoft:root /jre ${JAVA_HOME}

# Copy Application Jar and OpenTelemetry Agent 
COPY --chown=bntsoft:root build/libs/*.war ${BNT_CLOUD_PORTAL_HOME}/

# Remove plain WAR if exists and rename executable WAR
RUN rm -f ${BNT_CLOUD_PORTAL_HOME}/*-plain.war \
    && mv ${BNT_CLOUD_PORTAL_HOME}/*.war ${BNT_CLOUD_PORTAL_HOME}/bnt-cloud-portal-app.war

# Permissions 
RUN chmod -R 755 ${BNT_CLOUD_PORTAL_HOME}

# Switch to non-root user 
USER bntsoft
WORKDIR ${BNT_CLOUD_PORTAL_HOME}

EXPOSE 8081

CMD ["java", "-jar", "/opt/bnt-cloud-portal/bnt-cloud-portal-app.war"]

