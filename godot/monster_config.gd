class_name MonsterConfig
extends Resource
@export var monster_name: String = "Unnamed Monster"
@export var seed: String = "custom"
@export var canvas_width: int = 256
@export var canvas_height: int = 256
@export var parts: Array[Dictionary] = []
static func from_dictionary(data: Dictionary) -> MonsterConfig:
    var result := MonsterConfig.new()
    result.monster_name = str(data.get("name", "Unnamed Monster"))
    result.seed = str(data.get("seed", "custom"))
    var canvas: Dictionary = data.get("canvas", {})
    result.canvas_width = int(canvas.get("width", 256))
    result.canvas_height = int(canvas.get("height", 256))
    var raw_parts: Array = data.get("parts", [])
    for part in raw_parts:
        if part is Dictionary: result.parts.append(part)
    return result