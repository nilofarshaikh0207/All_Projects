FROM eclipse-temurin:21-jdk-alpine AS jre-builder

RUN jlink --output /jre --verbose --strip-debug --compress=2 --no-header-files --no-man-pages \
    --add-modules java.base,java.sql,java.naming,java.desktop,java.management,java.security.jgss,java.instrument,jdk.net,jdk.unsupported,java.xml,java.scripting,java.net.http,java.logging,java.prefs,java.rmi,java.security.sasl,java.xml.crypto,jdk.crypto.ec,jdk.crypto.cryptoki,jdk.localedata,jdk.zipfs,java.transaction.xa,java.compiler,jdk.management,jdk.management.agent,jdk.httpserver,java.se \
    && apk add --no-cache binutils \
    && strip -p --strip-unneeded /jre/lib/server/libjvm.so

FROM alpine:3.19.1

ENV BNTCP_DATACLIENT_HOME=/opt/bntcp-dataclient
ENV JAVA_HOME=/usr/lib/jvm/jre
ENV PATH=${JAVA_HOME}/bin:${PATH}

RUN apk update && apk add --no-cache bash dos2unix unzip curl \
    && mkdir -p ${BNTCP_DATACLIENT_HOME} ${JAVA_HOME}

RUN adduser -S -G root -u 1001 -s /bin/bash bntsoft

COPY --from=jre-builder --chown=bntsoft:root /jre ${JAVA_HOME}

COPY --chown=bntsoft:root build/libs/*.jar ${BNTCP_DATACLIENT_HOME}/

# Remove plain JAR if exists and rename executable JAR
RUN rm -f ${BNTCP_DATACLIENT_HOME}/*-plain.jar \
    && mv ${BNTCP_DATACLIENT_HOME}/*.jar ${BNTCP_DATACLIENT_HOME}/bntcp-dataclient.jar

RUN chmod -R 755 ${BNTCP_DATACLIENT_HOME}

USER bntsoft
WORKDIR ${BNTCP_DATACLIENT_HOME}

EXPOSE 8082

CMD ["java", "-jar", "/opt/bntcp-dataclient/bntcp-dataclient.jar"]
