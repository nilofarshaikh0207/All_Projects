FROM eclipse-temurin:21-jdk-alpine AS jre-builder

RUN jlink --output /jre --verbose --strip-debug --compress=2 --no-header-files --no-man-pages \
    --add-modules java.base,java.sql,java.naming,java.desktop,java.management,java.security.jgss,java.instrument,jdk.net,jdk.charsets,jdk.unsupported,java.xml,java.scripting,java.net.http,java.logging,java.prefs,java.rmi,java.security.sasl,java.xml.crypto,jdk.crypto.ec,jdk.crypto.cryptoki,jdk.localedata,jdk.zipfs,java.transaction.xa,java.compiler,jdk.management,jdk.management.agent,jdk.httpserver,java.se \
    && apk add --no-cache binutils \
    && strip -p --strip-unneeded /jre/lib/server/libjvm.so

FROM alpine:3.19.1

ENV BNT_TANGO_SIMULATOR_HOME=/opt/bnt-tango-simulator
ENV H2_DB_PATH=/opt/h2/data

ENV JAVA_HOME=/usr/lib/jvm/jre
ENV PATH=${JAVA_HOME}/bin:${PATH}

RUN apk update && apk add --no-cache bash dos2unix unzip curl \
    && mkdir -p ${BNT_TANGO_SIMULATOR_HOME} ${H2_DB_PATH} ${JAVA_HOME}

RUN adduser -S -G root -u 1001 -s /bin/bash bntsoft

COPY --from=jre-builder --chown=bntsoft:root /jre ${JAVA_HOME}

COPY --chown=bntsoft:root build/libs/*.war ${BNT_TANGO_SIMULATOR_HOME}/

# Remove plain WAR if exists and rename executable WAR
RUN rm -f ${BNT_TANGO_SIMULATOR_HOME}/*-plain.war \
    && mv ${BNT_TANGO_SIMULATOR_HOME}/*.war ${BNT_TANGO_SIMULATOR_HOME}/bnt-tango-simulator-app.war

RUN chown -R bntsoft:root ${BNT_TANGO_SIMULATOR_HOME} ${H2_DB_PATH} \
    && chmod -R 755 ${BNT_TANGO_SIMULATOR_HOME} \
    && chmod -R 775 ${H2_DB_PATH}

USER bntsoft
WORKDIR ${BNT_TANGO_SIMULATOR_HOME}

EXPOSE 8090

CMD ["java", "-jar", "/opt/bnt-tango-simulator/bnt-tango-simulator-app.war"]
