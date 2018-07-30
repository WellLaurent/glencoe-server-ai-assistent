#!/bin/sh

DEST_FOLDER="/usr/local/bin"

# install 32 bit dependencies for hgr2htree
apt install -y libc6-i386 lib32stdc++6

# copy binaries to DEST_FOLDER
cd bin

for FILENAME in *; do
	cp $FILENAME $DEST_FOLDER
	chmod 0755 "$DEST_FOLDER/$FILENAME"
	echo "Installed '$FILENAME' in '$DEST_FOLDER'."
done
