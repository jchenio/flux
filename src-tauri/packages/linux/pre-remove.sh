#!/bin/bash
/usr/bin/flux-service-uninstall

. /etc/os-release

if [ "$ID" = "deepin" ]; then
    if [ -f "/usr/share/applications/flux.desktop" ]; then
        echo "Removing deepin desktop file"
        rm -vf "/usr/share/applications/flux.desktop"
    fi
fi

