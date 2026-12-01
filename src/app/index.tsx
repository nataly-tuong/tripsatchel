import { useAuth, useClerk, useSignUp } from "@clerk/expo";
import { useState } from "react";
import { Alert, Button, StyleSheet, Text, TextInput, View } from "react-native";

export default function MainScreen() {
  const { isLoaded, isSignedIn } = useAuth();
  const { signUp } = useSignUp();

  const [emailAddress, setEmailAddress] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const { signOut } = useClerk();

  const showError = (error: any) => {
    const message =
      error?.errors?.map((e: any) => e.longMessage || e.message).join("\n") ||
      error?.message ||
      "Something went wrong. Please try again.";

    Alert.alert("Sign up failed", message);
  };

  const handleSignUp = async () => {
    try {
      const { error } = await signUp.password({
        emailAddress: emailAddress.trim(),
        password,
      });

      if (error) {
        showError(error);
        return;
      }

      const { error: sendError } = await signUp.verifications.sendEmailCode();

      if (sendError) {
        showError(sendError);
        return;
      }

      setIsVerifying(true);
      Alert.alert(
        "Verification email sent",
        "Check your email for the verification code.",
      );
    } catch (error) {
      showError(error);
    }
  };

  const handleVerify = async () => {
    try {
      const { error } = await signUp.verifications.verifyEmailCode({ code });

      if (error) {
        showError(error);
        return;
      }

      const { error: finalizeError } = await signUp.finalize();

      if (finalizeError) {
        showError(finalizeError);
      }
    } catch (error) {
      showError(error);
    }
  };

  if (!isLoaded) {
    return null;
  }

  if (isSignedIn) {
    return (
      <View style={styles.container}>
        <Text>You're signed in!</Text>
        <Button title="Sign out" onPress={() => signOut()} />
      </View>
    );
  }

  if (isVerifying) {
    return (
      <View style={styles.container}>
        <TextInput
          style={styles.input}
          value={code}
          placeholder="Enter your verification code"
          onChangeText={setCode}
          keyboardType="number-pad"
        />

        <Button title="Verify" onPress={handleVerify} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        autoCapitalize="none"
        autoCorrect={false}
        value={emailAddress}
        placeholder="Enter email"
        onChangeText={setEmailAddress}
        keyboardType="email-address"
      />

      <TextInput
        style={styles.input}
        value={password}
        placeholder="Enter password"
        secureTextEntry
        onChangeText={setPassword}
      />

      <Button title="Sign up" onPress={handleSignUp} />

      {/* Required for legacy bot protection on Expo web */}
      <View nativeID="clerk-captcha" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 12,
    justifyContent: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
});
