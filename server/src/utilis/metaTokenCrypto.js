import crypto from "crypto";

const getKey = () => {
  const key = process.env.META_TOKEN_ENCRYPTION_KEY;

  if (!key || !/^[a-f0-9]{64}$/i.test(key)) {
    throw new Error(
      "META_TOKEN_ENCRYPTION_KEY must be a 64-character hexadecimal key",
    );
  }

  return Buffer.from(key, "hex");
};

export const encryptMetaToken = (token) => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getKey(), iv);

  const encrypted = Buffer.concat([
    cipher.update(token, "utf8"),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return [
    "enc",
    "v1",
    iv.toString("hex"),
    authTag.toString("hex"),
    encrypted.toString("hex"),
  ].join(":");
};

export const decryptMetaToken = (encryptedToken) => {
  const [prefix, version, ivHex, tagHex, dataHex] = encryptedToken.split(":");

  if (prefix !== "enc" || version !== "v1" || !dataHex) {
    throw new Error("Invalid encrypted Meta token format");
  }

  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    getKey(),
    Buffer.from(ivHex, "hex"),
  );

  decipher.setAuthTag(Buffer.from(tagHex, "hex"));

  return Buffer.concat([
    decipher.update(Buffer.from(dataHex, "hex")),
    decipher.final(),
  ]).toString("utf8");
};
