import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Button, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { questions } from "../questions";

// define types for quiz data
interface QuizItem {
  id: number;
  type: "multiple" | "truefalse" | "checkbox";
  question: string;
  choices: Record<string, string>;
  answer: string | string[];
}

// the editor state may temporarily include an index for existing items
type EditableQuizItem = QuizItem & { index?: number };

// shallow clone of questions with typing
const initialQuizItems: QuizItem[] = JSON.parse(JSON.stringify(questions));

export default function QuizScreen() {
  const router = useRouter();

  /* ----- shared state ------------------------------------------------- */
  const [tab, setTab] = useState<'preview' | 'settings'>('preview');
  const [quizItems, setQuizItems] = useState<QuizItem[]>(initialQuizItems);
  const [timeLimit, setTimeLimit] = useState<number>(60); // seconds
  const [remainingTime, setRemainingTime] = useState<number>(timeLimit);

  /* preview-specific state ------------------------------------------------ */
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const currentQuestion = quizItems[currentIndex];

  /* editing form state */
  const [editingQuestion, setEditingQuestion] = useState<EditableQuizItem | null>(null);

  /* --------------------------------------------------------------------- */

  const selectAnswer = (choice: string) => {
    setAnswers({ ...answers, [currentIndex]: choice });
  };

  const computeScoreAndFinish = () => {
    let score = 0;
    quizItems.forEach((q, i) => {
      if (answers[i] === q.answer) score++;
    });

    router.push({
      pathname: '/results',
      params: { score: String(score) },
    });
  };

  const nextQuestion = () => {
    if (currentIndex < quizItems.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      computeScoreAndFinish();
    }
  };

  const prevQuestion = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  /* timer effect – start when preview tab is active */
  useEffect(() => {
    let interval: any;
    if (tab === 'preview') {
      setRemainingTime(timeLimit);
      interval = setInterval(() => {
        setRemainingTime((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            computeScoreAndFinish();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [tab, timeLimit]);

  /* render helpers ------------------------------------------------------ */
  const renderPreview = () => (
    <>
      <Text style={styles.timer}>Time: {remainingTime}s</Text>
      <Text style={styles.question}>
        {currentIndex + 1}. {currentQuestion.question}
      </Text>

      {Object.entries(currentQuestion.choices as Record<string, string>).map(
        ([key, value]) => (
          <TouchableOpacity
            key={key}
            style={[
              styles.choice,
              answers[currentIndex] === key && styles.selected,
            ]}
            onPress={() => selectAnswer(key)}
          >
            <Text>
              {key}. {value}
            </Text>
          </TouchableOpacity>
        )
      )}

      <View style={styles.buttons}>
        <Button
          title="Previous"
          onPress={prevQuestion}
          disabled={currentIndex === 0}
        />
        <Button
          title={
            currentIndex === quizItems.length - 1 ? 'Finish' : 'Next'
          }
          onPress={nextQuestion}
        />
      </View>
    </>
  );

  const renderSettings = () => (
    <View>
      <Text style={styles.settingLabel}>Timer (seconds):</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={String(timeLimit)}
        onChangeText={(t) => {
          const n = parseInt(t, 10);
          if (!isNaN(n)) setTimeLimit(n);
        }}
      />

      <View style={styles.settingHeader}>
        <Text style={styles.settingLabel}>Questions</Text>
        <Button
          title="Add Question"
          onPress={() =>
            setEditingQuestion({
              id: Date.now(),
              question: '',
              choices: { A: '', B: '', C: '', D: '' },
              answer: 'A',
              type: 'multiple',
            })
          }
        />
      </View>

      {quizItems.map((q: QuizItem, index: number) => (
        <View key={q.id || index} style={styles.settingItem}>
          <Text style={styles.settingText}>{q.question || '<no text>'}</Text>
          <View style={styles.settingButtons}>
            <Button
              title="Edit"
              onPress={() => setEditingQuestion({ ...q, index })}
            />
            <Button
              title="Delete"
              color="red"
              onPress={() => {
                setQuizItems((prev) => prev.filter((_, i) => i !== index));
              }}
            />
          </View>
        </View>
      ))}

      {/* question editor modal */}
      {editingQuestion && (
        <View style={styles.modal}>
          <TextInput
            style={styles.input}
            placeholder="Question text"
            value={editingQuestion.question}
            onChangeText={(text) =>
              setEditingQuestion({ ...editingQuestion, question: text })
            }
          />
          {Object.keys(editingQuestion.choices).map((key) => (
            <TextInput
              key={key}
              style={styles.input}
              placeholder={`Choice ${key}`}
              value={editingQuestion.choices[key]}
              onChangeText={(text) =>
                setEditingQuestion({
                  ...editingQuestion,
                  choices: { ...editingQuestion.choices, [key]: text },
                })
              }
            />
          ))}
          <TextInput
            style={styles.input}
            placeholder="Correct answer letter"
            value={String(editingQuestion.answer)}
            onChangeText={(a) =>
              setEditingQuestion({ ...editingQuestion, answer: a })
            }
          />
          <View style={styles.buttons}>
            <Button
              title="Save"
              onPress={() => {
                const { index, ...item } = editingQuestion as EditableQuizItem;
                if (index !== undefined) {
                  const newList = [...quizItems];
                  newList[index] = item;
                  setQuizItems(newList);
                } else {
                  setQuizItems((prev: QuizItem[]) => [...prev, item]);
                }
                setEditingQuestion(null);
              }}
            />
            <Button
              title="Cancel"
              color="gray"
              onPress={() => setEditingQuestion(null)}
            />
          </View>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.tabBar}>
        <TouchableOpacity
          onPress={() => setTab('preview')}
          style={[styles.tab, tab === 'preview' && styles.activeTab]}
        >
          <Text>Preview Quiz</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setTab('settings')}
          style={[styles.tab, tab === 'settings' && styles.activeTab]}
        >
          <Text>Quiz Settings</Text>
        </TouchableOpacity>
      </View>

      {tab === 'preview' ? renderPreview() : renderSettings()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
  },
  timer: {
    fontSize: 16,
    marginBottom: 10,
    fontWeight: "500",
  },
  question: {
    fontSize: 20,
    marginBottom: 15,
    fontWeight: "600",
  },
  choice: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 6,
    marginVertical: 6,
  },
  selected: {
    backgroundColor: "#cce5ff",
  },
  buttons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  // settings styles
  settingLabel: {
    fontSize: 16,
    marginTop: 10,
    fontWeight: "500",
  },
  input: {
    borderWidth: 1,
    borderRadius: 4,
    padding: 8,
    marginVertical: 5,
  },
  settingHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 15,
  },
  settingItem: {
    borderWidth: 1,
    borderRadius: 4,
    padding: 10,
    marginVertical: 5,
  },
  settingText: {
    fontSize: 14,
  },
  settingButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
  },
  modal: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 6,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  // tab bar
  tabBar: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 20,
  },
  tab: {
    padding: 10,
    marginHorizontal: 5,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  activeTab: {
    backgroundColor: "#ddd",
  },
});
