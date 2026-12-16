"""Rebuild the exploratory KazFakeCorpus baseline used by Waypoint's overview."""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import unicodedata
from urllib.request import urlopen

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix, f1_score
from sklearn.pipeline import make_pipeline

REVISION = "bd9bdd36d1171f0031cc448c808ebee6ecacd6d0"
REPOSITORY = "Anargul-Aimuratovna/news-veracity-corpus"
FILES = {
    "corpus_labelstudio_export.json": "aa632a5e2f17389d0eba55823d8bc9b625e7572ac74101f99a67dcb5d24bad3f",
    "external_validation_set.json": "38ef928eaab90188013f9cc2ec9432f5d28b680491885a40837aa666f000b2b0",
}
CLASSES = ["REAL", "FAKE"]
OUTPUT = Path(__file__).resolve().parents[1] / "src/features/overview/pilot-results.json"


def load_data(name, data_dir):
    if data_dir:
        raw = (data_dir / name).read_bytes()
    else:
        url = f"https://raw.githubusercontent.com/{REPOSITORY}/{REVISION}/data/{name}"
        with urlopen(url, timeout=90) as response:
            raw = response.read()
    if hashlib.sha256(raw).hexdigest() != FILES[name]:
        raise ValueError(f"Unexpected SHA-256 for {name}. Check the data revision.")
    return json.loads(raw)


def normalized(text):
    key = " ".join(unicodedata.normalize("NFKC", text).casefold().split())
    if not key:
        raise ValueError("A document was empty after normalization.")
    return key


def training_records(rows):
    records = {}
    for row in rows:
        labels = {
            label.upper()
            for annotation in row["annotations"] if not annotation.get("was_cancelled")
            for field in annotation["result"] if field["from_name"] == "doc_label"
            for label in field["value"]["choices"]
        }
        if len(labels) != 1 or not labels.issubset(CLASSES):
            raise ValueError(f"Missing or ambiguous class for record {row['id']}.")
        label = labels.pop()
        text = normalized(row["data"]["text"])
        if text in records and records[text] != label:
            raise ValueError("The same normalized text has conflicting labels.")
        records[text] = label
    return records


def scores(truth, predictions):
    return {
        "accuracy": round(float(accuracy_score(truth, predictions)), 6),
        "macroF1": round(float(f1_score(truth, predictions, average="macro", labels=CLASSES, zero_division=0)), 6),
        "confusion": confusion_matrix(truth, predictions, labels=CLASSES).tolist(),
    }


def evaluate(rows, predictions, majority):
    results = {}
    for code in ["all", "RU", "KZ"]:
        indices = [i for i, row in enumerate(rows) if code == "all" or row["Language"] == code]
        truth = [rows[i]["Class"] for i in indices]
        results[code] = {
            "count": len(truth),
            "classes": dict(Counter(truth)),
            "model": scores(truth, [predictions[i] for i in indices]),
            "constant": scores(truth, [majority] * len(truth)),
        }
    return results


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data-dir", type=Path, help="Read both original JSON files from this directory.")
    args = parser.parse_args()
    primary = load_data("corpus_labelstudio_export.json", args.data_dir)
    external = load_data("external_validation_set.json", args.data_dir)
    train = training_records(primary)
    test_texts = [normalized(row["TEXT"]) for row in external]
    if len(set(test_texts)) != len(test_texts) or set(train).intersection(test_texts):
        raise ValueError("Duplicate or overlapping external documents. Review the split before training.")
    if any(row["Class"] not in CLASSES or row["Language"] not in ("RU", "KZ") for row in external):
        raise ValueError("Unexpected external language or label.")

    # Fit every learned transformation on the main export only. Keep the external set fixed.
    model = make_pipeline(
        TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True, lowercase=False),
        LogisticRegression(C=1.0, solver="liblinear", max_iter=1000, random_state=42),
    )
    model.fit(list(train), list(train.values()))
    predictions = model.predict(test_texts)
    # Explore one distinctive feature after scoring. This is a diagnostic, not a tuning rule.
    vectorizer, classifier = model.steps[0][1], model.steps[1][1]
    if list(classifier.classes_) != ["FAKE", "REAL"]:
        raise ValueError("Check the sign of the feature weights before computing this diagnostic.")
    strongest = int(classifier.coef_[0].argmin())
    training_features = vectorizer.transform(list(train))
    external_features = vectorizer.transform(test_texts)
    train_labels = list(train.values())
    feature_counts = Counter(train_labels[i] for i in training_features[:, strongest].nonzero()[0])
    counts = Counter(train.values())
    majority = counts.most_common(1)[0][0]
    results = {
        "source": f"https://github.com/{REPOSITORY}/tree/{REVISION}",
        "sha256": FILES,
        "primary": {
            "rows": len(primary),
            "unique": len(train),
            "classes": dict(counts),
            "idLanguageCodes": dict(Counter(row["data"]["NEWS_ID"].split("_")[1] for row in primary)),
        },
        "constantClass": majority,
        "matrixOrder": CLASSES,
        "external": evaluate(external, predictions, majority),
        "diagnostic": {
            "strongestFakeFeature": vectorizer.get_feature_names_out()[strongest],
            "trainingDocuments": {label: feature_counts[label] for label in CLASSES},
            "externalDocuments": int(external_features[:, strongest].nnz),
            "emptyExternalVectors": int((external_features.getnnz(axis=1) == 0).sum()),
        },
        "externalSources": {
            source: dict(Counter(row["Class"] for row in external if row["Source"] == source))
            for source in sorted({row["Source"] for row in external})
        },
    }
    OUTPUT.write_text(json.dumps(results, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    print(OUTPUT)
    print(json.dumps(results["external"], indent=2))


if __name__ == "__main__":
    main()
