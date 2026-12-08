# Code-Vorlagen

<!-- v-pre: the {{ }} markers below are template syntax for ParsonXam, not for Vue. -->
::: v-pre

Bei einer **Code-Vorlage** (Code template) ist der Großteil des Codes vorgegeben. Darin sind **Lücken**, in die die Schüler:innen kleine **Teile** ziehen: ein Schlüsselwort, eine Annotation, eine Bedingung.

Das passt gut, wenn es nicht um die Reihenfolge ganzer Zeilen geht, sondern um die richtigen Bausteine an der richtigen Stelle:

- SQL-Abfragen (`SELECT`, `WHERE`, `JOIN`, Unterabfragen)
- Annotationen in Java, etwa JPA-Mappings oder REST-Controller
- Konfigurationsdateien, HTML, CSS, YAML

## Vorlage anlegen

1. Klicken Sie auf der Seite der Prüfung auf „+ Add puzzle“.
2. Wählen Sie unter „Kind of puzzle“ **„Code template“**.
3. Geben Sie Titel und Aufgabenstellung ein.
4. Schreiben Sie unter „Code template“ den **vollständigen, richtigen Code**.
5. Machen Sie aus den Stellen, die die Schüler:innen ergänzen sollen, **Teile**: Text markieren und **„Mark as piece“** klicken. Der Text bekommt doppelte geschweifte Klammern, zum Beispiel `{{@Id}}`.
6. Tragen Sie unter „Red herrings“ falsche Teile ein, eines pro Zeile (optional).
7. Klicken Sie auf „Save puzzle“.

![Text in der Vorlage markieren, dann „Mark as piece“](/images/puzzle-vorlage-markieren.png)

Rechts sehen Sie zwei Vorschauen: **„Solution preview“** zeigt jede Lücke mit den Teilen, die hineingehören. **„Student preview“** zeigt, was die Schüler:innen sehen: den Code mit leeren Lücken und darunter die gemischten Teile.

![Editor für eine Code-Vorlage mit Lösungs- und Schülervorschau](/images/puzzle-vorlage.png)

## Die Schreibweise

Sie können die Klammern auch selbst tippen. Unter „Syntax“ im Editor steht eine Kurzfassung.

| Schreibweise | Bedeutung |
|---|---|
| `{{SELECT}}` | ein Teil. Der Text verschwindet aus dem Code und wird zu einem Teil, das die Schüler:innen platzieren. |
| `{{@Id}} {{@GeneratedValue}}` | Teile, die nur durch Leerzeichen getrennt sind, bilden **eine Lücke**. Hier gehören zwei Teile in einer bestimmten Reihenfolge hinein. |
| `{{~@Entity}} {{@Table(...)}}` | Eine Tilde am ersten Teil: Die Teile dieser Lücke dürfen **in beliebiger Reihenfolge** stehen. Der Knopf „Any order“ setzt oder entfernt die Tilde an der Lücke, in der der Cursor steht. |
| `{{}}` | eine **leere Lücke**. Richtig ist, nichts hineinzulegen. So verraten die Lücken nicht, wo etwas hingehört. |
| `\{{` | zwei geschweifte Klammern als normaler Text |

Alles außerhalb der Klammern ist fester Code, auch die Einrückung. Ein Komma zwischen zwei Teilen trennt sie in zwei Lücken. Eine Vorlage hat höchstens 80 Zeilen, 30 Lücken und 60 Teile.

### Beispiel: JPA-Entity

```java
{{~@Entity}} {{@Table(name = "orders")}}
public class Order {
    {{~@Id}} {{@GeneratedValue(strategy = GenerationType.IDENTITY)}}
    private Long id;

    {{@Column(nullable = false)}}
    private String customer;

    {{}}
    private String note;

    {{@OneToMany(mappedBy = "order")}}
    private List<Item> items;
}
```

Mit den Ablenkungen `@Embedded`, `@ManyToOne` und `@Transient`. Über `note` ist eine leere Lücke: Wer dort `@Transient` hineinlegt, verliert Punkte.

## Mehrfach verwendbare Teile

Unter „Pieces“ sehen Sie alle Teile. Mit **„reusable“** darf ein Teil beliebig oft verwendet werden, zum Beispiel `SELECT`, `FROM` und `WHERE` in einer Abfrage mit Unterabfrage. Die Schüler:innen sehen es nur einmal, mit dem Zeichen ∞.

Ohne „reusable“ bekommt jedes Vorkommen ein eigenes Teil: Kommt `)` zweimal in der Lösung vor, gibt es zwei Teile `)`.

## Bewertung {#bewertung}

Jede Lücke wird für sich bewertet:

- Teile, die in der richtigen Reihenfolge in der richtigen Lücke liegen, zählen. Bei einer Lücke mit Tilde ist die Reihenfolge egal.
- Fehlende Teile, zusätzliche Teile, Ablenkungen und alles in einer leeren Lücke kosten Punkte.
- Ein richtiges Teil in der falschen Lücke zählt nirgends.

Das Puzzle ergibt die Summe der Treffer geteilt durch die Summe der erwarteten (oder, wenn mehr gelegt wurde, der gelegten) Teile.

## Tipps für gute Vorlagen

- Schreiben Sie zuerst den **echten, funktionierenden Code**, dann markieren Sie Teile. 3 bis 12 Lücken sind typisch. Viel fester Code gibt den Schüler:innen Halt.
- Ein Teil ist eine sinnvolle Einheit: eine Annotation, ein Schlüsselwort, eine Bedingung. Nicht einzelne Zeichen, nicht ganze Anweisungen.
- Setzen Sie die Tilde, wenn die Reihenfolge wirklich egal ist, etwa bei Annotationen an einem Feld oder Spalten in einem `SELECT`.
- Ablenkungen sind plausible Verwechslungen: `HAVING` statt `WHERE`, `@ManyToOne` statt `@OneToMany`.
- Achten Sie darauf, dass es nur eine sinnvolle Lösung gibt. Wenn zwei Teile zwischen Lücken getauscht werden könnten, wird eine richtige Antwort falsch bewertet. Die Aufgabenstellung soll sagen, was verlangt ist.
:::
