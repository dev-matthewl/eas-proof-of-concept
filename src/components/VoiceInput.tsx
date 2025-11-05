import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Platform, PermissionsAndroid } from "react-native";
import Voice from "@react-native-voice/voice";

type VoiceInputProps = {
    label: string;
    language?: string;
    onResult?: (text: string) => void;
    placeholder?: string;
    style?: any;
};

const VoiceInput: React.FC<VoiceInputProps> = ({ label, language = "en-US", onResult, placeholder = "Speak...", style }) => {
    const [text, setText] = useState<string>("");
    const [error, setError] = useState<string | null>(null);
    const [listening, setListening] = useState<boolean>(false);

    useEffect(() => {
        Voice.onSpeechResults = onSpeechResults;
        Voice.onSpeechError = onSpeechError;

        return () => {
            Voice.destroy().then(Voice.removeAllListeners);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (onResult) onResult(text);
    }, [text, onResult]);

    const onSpeechResults = (e: any) => {
        const results: string[] = e.value || [];
        if (results.length > 0) {
            setText(results[0]);
            setError(null);
        }
    };

    const onSpeechError = (e: any) => {
        setError(e?.error?.message || "Speech recognition error");
        setListening(false);
    };

    const requestAndroidPermission = async () => {
        if (Platform.OS !== "android") return true;
        const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO, {
            title: "Microphone Permission",
            message: "This app needs access to your microphone for speech input.",
            buttonPositive: "OK",
        });
        return granted === PermissionsAndroid.RESULTS.GRANTED;
    };

    const startListening = async () => {
        const ok = await requestAndroidPermission();
        if (!ok) {
            setError("Microphone permission denied");
            return;
        }

        try {
            setError(null);
            setListening(true);
            await Voice.start(language);
        } catch (e: any) {
            setError(e?.message || "Failed to start Voice");
            setListening(false);
        }
    };

    const stopListening = async () => {
        try {
            await Voice.stop();
        } catch (_) {
            // ignore
        } finally {
            setListening(false);
        }
    };

    const toggle = () => {
        if (listening) {
            stopListening();
        } else {
            startListening();
        }
    };

    return (
        <View style={[styles.container, style]}>
            <Text style={styles.label}>{label}</Text>
            <View style={styles.row}>
                <TextInput
                    value={text}
                    onChangeText={setText}
                    placeholder={placeholder}
                    style={styles.input}
                    multiline
                />
                <TouchableOpacity onPress={toggle} style={[styles.button, listening && styles.buttonActive]}>
                    <Text style={styles.buttonText}>{listening ? "Stop" : "Speak"}</Text>
                </TouchableOpacity>
            </View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { marginVertical: 8 },
    label: { fontSize: 14, marginBottom: 6, color: "#222" },
    row: { flexDirection: "row", alignItems: "center" },
    input: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 6,
        paddingHorizontal: 10,
        paddingVertical: 8,
        backgroundColor: "#fff",
    },
    button: {
        marginLeft: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        backgroundColor: "#007AFF",
        borderRadius: 6,
    },
    buttonActive: {
        backgroundColor: "#FF3B30",
    },
    buttonText: { color: "#fff", fontWeight: "600" },
    error: { marginTop: 6, color: "red", fontSize: 12 },
});

export default VoiceInput;